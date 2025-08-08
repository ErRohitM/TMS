from datetime import date, timedelta, datetime

from django.contrib.auth.mixins import LoginRequiredMixin
from django.db.models import Q
from django.http import JsonResponse
from rest_framework.generics import CreateAPIView, ListAPIView, ListCreateAPIView, RetrieveUpdateAPIView

from . models import Tasks, AssociateProductivityTimeSheet
from . serializers import (GetCreateTaskSerializer, ReviewMonitorTimeSheets,
                           AssociateProductivityTimeSheetSerializer,
                           GetMyTeamMemebers)
from users.models import BaseUser


class CreateAssignTasks(CreateAPIView, LoginRequiredMixin):
    queryset = Tasks.objects.all()
    serializer_class = GetCreateTaskSerializer

class ManagerReviewMonitorAssociateWorkHours(ListAPIView, LoginRequiredMixin):
    queryset = Tasks.objects.all()
    serializer_class = ReviewMonitorTimeSheets

class AssociateAssignedTasks(ListCreateAPIView, LoginRequiredMixin):
    queryset = Tasks.objects.all()
    serializer_class = GetCreateTaskSerializer

    def get_queryset(self):
        try:
            # user look up
            user_id = self.request.query_params.get('user_id') #can be fetched from request also for more
            # filter weekly / daily tasks
            periodic_lookup_type = self.request.query_params.get('periodic_lookup')

            # date range filter
            date_ranges = self.request.query_params.get('date_ranges')
            print("date_ranges------",date_ranges)

            """
            filter Task model with periodic_lookup_type
            defaults to 
            daily task
            no pending tasks
            """
            
            # week reports
            # calculate this week date range using today
            today = date.today()

            # find day of this week
            # using isoweekday
            day_of_week = today.isoweekday() - 1
            # Calculate the date of the Monday of the current week
            monday_of_this_week = today - timedelta(days=day_of_week)
            # Generate a list of all dates in the current week
            current_week_dates = []
            for i in range(7):
                current_week_dates.append(monday_of_this_week + timedelta(days=i))

            query_filter = Q()

            if periodic_lookup_type == 'weekly' and user_id:
                query_filter &= (Q(assign_to=user_id) &
                                Q(task_date__in=current_week_dates))
            elif(periodic_lookup_type == 'daily' and user_id):
                query_filter &= Q(assign_to=user_id)

            if date_ranges:
                start_str, end_str = date_ranges.split(',')

                start_date = datetime.fromisoformat(start_str.replace("Z", "+00:00"))
                end_date = datetime.fromisoformat(end_str.replace("Z", "+00:00"))
                query_filter &= (Q(task_date__gte=start_date) &
                                 Q(task_date__lte=end_date))

            return Tasks.objects.filter(Q(query_filter))

        except RuntimeError as e:
            return JsonResponse({"error": "failed to fetch Tasks"}, status=400)


class CreateAssociateProductivityTimeSheet(ListCreateAPIView, LoginRequiredMixin):
    queryset = AssociateProductivityTimeSheet.objects.all()
    serializer_class = AssociateProductivityTimeSheetSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')
        return AssociateProductivityTimeSheet.objects.all().filter(created_by__id=user_id)

class GetAllMyTeamAssociates(ListAPIView, LoginRequiredMixin):
    queryset = Tasks.objects.all()
    serializer_class = GetMyTeamMemebers

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')

        # filter & return all baseuser who created by manager
        # return Tasks.objects.select_related('assign_to').filter(created_by__id=user_id)
        return BaseUser.objects.filter(created_by__id=user_id)