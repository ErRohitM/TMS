import threading
from rest_framework_simplejwt.authentication import JWTAuthentication

_user = threading.local()

class TrackingJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        user_auth_tuple = super().authenticate(request)
        if user_auth_tuple:
            user, token = user_auth_tuple
            _user.user = user
        else:
            _user.user = None
        return user_auth_tuple

def get_current_user():
    return getattr(_user, 'user', None)
