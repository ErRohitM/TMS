from django.urls import path

from .views import (CreateAssignTasks, ManagerReviewMonitorAssociateWorkHours,
                    AssociateProductivityTimeSheetSerializer, AssociateAssignedTasks,
                    GetAllMyTeamAssociates, CreateAssociateProductivityTimeSheet)

urlpatterns = [
    path('create_assign_task/', CreateAssignTasks.as_view(), name='create-task'),
    path('get_create_associate_timesheet/', CreateAssociateProductivityTimeSheet.as_view(), name='get-create-timesheets'),
    path('review_monitor_timesheets/', ManagerReviewMonitorAssociateWorkHours.as_view(), name='manager-review-monitor-timesheets'),
    path('assigned_tasks/', AssociateAssignedTasks.as_view(), name='assigned-tasks'),
    path('get_all_my_associates/', GetAllMyTeamAssociates.as_view(), name='get-team-members'),
    # path('create_associate_timesheet/', CreateAssociateProductivityTimeSheet.as_view(), name='create-time-sheet')
]