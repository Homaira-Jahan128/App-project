from django.contrib import admin
from django.urls    import path, include
from django.conf    import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/',              admin.site.urls),
    path('api/auth/',           include('users.urls')),
    path('api/items/',          include('library.urls')),
    path('api/',                include('loans.urls')),
    path('api/notifications/',  include('notifications.urls')),  # ← যোগ করো
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)