from .models import UserProfile
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.shortcuts import render, redirect
from django.http import HttpResponseForbidden
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST

User = get_user_model()


def login_view(request):
    if request.method == "POST":
        email = request.POST.get("email", "").strip().lower()
        password = request.POST.get("password", "")

        user = authenticate(request, username=email, password=password)

        if user is not None:
            login(request, user)
            return redirect("parent-overview")

        return render(request, "auth/login.html", {
            "error": "Неверный email или пароль."
        })

    return render(request, "auth/login.html")


def register_view(request):
    if request.method == "POST":
        name = request.POST.get("name", "").strip()
        email = request.POST.get("email", "").strip().lower()
        password = request.POST.get("password", "")
        confirm = request.POST.get("confirm", "")
        terms = request.POST.get("terms")

        errors = {}

        if len(name) < 2:
            errors["name"] = "Введите имя."

        if not email or "@" not in email:
            errors["email"] = "Введите корректный email."
        elif User.objects.filter(username=email).exists():
            errors["email"] = "Этот email уже зарегистрирован."

        if password != confirm:
            errors["confirm"] = "Пароли не совпадают."

        if not terms:
            errors["terms"] = "Необходимо принять условия."

        if password and password == confirm:
            try:
                validate_password(password)
            except ValidationError as exc:
                errors["password"] = " ".join(exc.messages)

        if errors:
            return render(request, "auth/register.html", {
                "errors": errors,
                "name": name,
                "email": email,
            })

        user = User.objects.create_user(
            username=email,
            email=email,
            first_name=name,
            password=password,
        )
        UserProfile.objects.create(
            user=user,
            role="parent"
        )
        login(request, user)
        return redirect("parent-overview")

    return render(request, "auth/register.html")


@require_POST
def logout_view(request):
    logout(request)
    return redirect("auth-login")
@login_required(login_url="auth-login")
def role_page(request, role, page):

    if role == "admin-panel":
        if not request.user.is_staff:
            return HttpResponseForbidden(
                "Access denied."
            )

        folder = "admin"

    else:
        profile = getattr(request.user, "profile", None)

        if profile is None or profile.role != role:
            return HttpResponseForbidden(
                "Access denied."
            )

        folder = role

    return render(
        request,
        f"{folder}/{page}.html"
    )
