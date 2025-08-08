"""
Associates and  Managers Permissions
Add New app, New  model, New permission as required
"""
GROUP_PERMISSIONS_MAP = {
    'ASSOCIATE': {
    'app_label': 'task_manager',
    'model': 'Tasks',
    'permissions': ['view_tasks', 'view_timesheets']
    },
    'MANAGER': {
    'app_label': 'task_manager',
    'model': 'Tasks',
    'permissions': ['view_tasks', 'assign_task', 'review_task', 'monitor_task',
                    'view_timesheets', 'assign_timesheet', 'review_timesheet', 'monitor_timesheet']
    }
}
