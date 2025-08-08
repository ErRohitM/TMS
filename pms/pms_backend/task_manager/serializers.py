from datetime import datetime, timedelta

from django.db import transaction
from rest_framework import serializers
from . models import Tasks, AssociateProductivityTimeSheet
from users.models import BaseUser


class GetCreateTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tasks
        fields = ['id', 'title', 'description', 'task_date', 'estimated_hours', 'assign_to']

class AssociateProductivityTimeSheetSerializer(serializers.ModelSerializer):
    """
    Associate work sheet serializer.
    Automatically locks the object after creation.
    Prevents updates if the object is locked.
    """

    # start_time = serializers.TimeField(read_only=True)
    # end_time = serializers.TimeField(read_only=True)
    #
    class Meta:
        model = AssociateProductivityTimeSheet
        fields = ['task', 'start_time', 'end_time', 'created_at']

    def create(self, validated_data):
        instance = super().create(validated_data)
        instance.lock()
        return instance

    def update(self, instance, validated_data):
        if instance.is_locked:
            raise serializers.ValidationError("This record is locked and cannot be updated.")
        return super().update(instance, validated_data)

class ReviewMonitorTimeSheets(serializers.ModelSerializer):
    estimated_hours = serializers.IntegerField()
    productive_worked_hours = serializers.SerializerMethodField(read_only=True)
    assigned_to_user_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Tasks
        fields = ['estimated_hours', 'productive_worked_hours', 'assigned_to_user_name']

    def get_productive_worked_hours(self, obj):
        times = obj.associateproductivitytimesheet_set.all().values_list('start_time', 'end_time')
        # return times
        for time in times:
            if len(time) == 2:
                # calcluate productive work hours
                # Convert time to datetime for the same arbitrary date
                start_time = time[0]
                end_time = time[1]

                # Handle overnight shifts (e.g. start: 22:00, end: 06:00)
                if end_time < start_time:
                    end_time += timedelta(days=1)

                diff = end_time - start_time
                return round(diff.total_seconds() / 3600, 2)

    def get_assigned_to_user_name(self, obj):
        return obj.assign_to.first_name + " " + obj.assign_to.last_name if obj.assign_to else None


class GetMyTeamMemebers(serializers.ModelSerializer):
    member_name = serializers.SerializerMethodField(read_only=True)
    member_id = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = BaseUser
        fields = ['member_id', 'member_name']

    def get_member_name(self, obj):
        # filter team associates
        return obj.first_name + " " + obj.last_name

    def get_member_id(self, obj):
        return obj.id