from django.contrib import admin
from django.urls import path
from django.views.generic import TemplateView, RedirectView
from core import views


PAGES = {
    "parent": [
        "overview", "children", "location", "zones",
        "routes", "activity", "sleep", "messages",
        "sos", "notifications", "settings"
    ],
    "child": [
        "home", "profile", "contacts",
        "messages", "sos", "device"
    ],
    "admin-panel": ["dashboard", "users", "support"],
}


urlpatterns = [
    path("admin/", admin.site.urls),
    path("", RedirectView.as_view(url="/auth/login/")),

    path("auth/login/", views.login_view, name="auth-login"),
    path("auth/register/", views.register_view, name="auth-register"),
    path("auth/logout/", views.logout_view, name="auth-logout"),

    path("auth/forgot/", TemplateView.as_view(
        template_name="auth/forgot.html"
    )),
    path("auth/reset/", TemplateView.as_view(
        template_name="auth/reset.html"
    )),
]

for prefix, pages in PAGES.items():
    folder = "admin" if prefix == "admin-panel" else prefix

    for page in pages:
        urlpatterns.append(
            path(
                f"{prefix}/{page}/",
                TemplateView.as_view(
                    template_name=f"{folder}/{page}.html"
                ),
                name=f"{prefix}-{page}",
            )
        )
