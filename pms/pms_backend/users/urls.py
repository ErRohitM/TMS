from django.urls import path

from .views import WhoIsRequester, CreateUserProfiles

urlpatterns = [
    path('create_new_users/', CreateUserProfiles.as_view(), name='create-user'),
    path('identify_yourself/', WhoIsRequester.as_view(), name='who-is-requester')
    ]