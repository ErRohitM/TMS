from django.conf import settings
from django.db import models
from common.models import BaseModels

class Tasks(BaseModels):
    """
    Manager assigned task details
    """
    title = models.CharField(max_length=555)
    description = models.TextField()
    task_date = models.DateTimeField(auto_now=False, auto_now_add=False)
    worked_status = models.BooleanField(default=False)

    estimated_hours = models.PositiveIntegerField(verbose_name='Estimated Hours Required', blank=False)
    worked_hours = models.PositiveIntegerField(verbose_name='Total Task Worked Hours', blank=True, null=True)

    # assigning task to associate
    assign_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=False,  # Make it mandatory
        blank=False,  # Not Allowed blank fields
        related_name='assign_tasks',
        verbose_name='Task Assigned To'
    )



# class TaskWorkLogs(BaseModels):
#     """
#     Associate work status for productivity
#     """
#     # working  task
#     task = models.ForeignKey(Tasks, default="Default", on_delete=models.SET_DEFAULT)
#
#     # productivity
#     work_start_time = models.TimeField(auto_now=False, auto_now_add=False, blank=True)
#     work_end_time = models.TimeField(auto_now_add=True)


class AssociateProductivityTimeSheet(BaseModels):
    """
    Actual Worked Hours on each Task.
    """
    task = models.ForeignKey(Tasks, on_delete=models.CASCADE) # sets to worked task id if Task is deleted

    # worked hours
    # productivity
    start_time = models.DateTimeField(auto_now=False, auto_now_add=False, blank=True)
    end_time = models.DateTimeField(auto_now=False, auto_now_add=False, blank=True)

    # manager reviewed status & approval status
    # approval_status = models.BooleanField(verbose_name="Manager Reviewed and Approved Status")

    # Once created, timesheets become read-only
    # prevents modification.
    is_locked = models.BooleanField(default=False)

    def lock(self):
        self.is_locked = True
        self.save()