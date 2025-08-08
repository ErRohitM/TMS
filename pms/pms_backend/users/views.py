from django.contrib.auth.mixins import LoginRequiredMixin
from rest_framework.generics import ListAPIView, CreateAPIView

from . models import BaseUser
from . serializers import UserDetailsSerializer, CreateUserProfilesSerializer

class WhoIsRequester(ListAPIView, LoginRequiredMixin):
    queryset = BaseUser
    serializer_class = UserDetailsSerializer

    def get_queryset(self):
        user = self.request.user
        return BaseUser.objects.all().filter(id=user.id)


class CreateUserProfiles(CreateAPIView):
    queryset = BaseUser
    serializer_class = CreateUserProfilesSerializer