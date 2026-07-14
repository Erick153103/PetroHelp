"""
Permisos de PetroHelp, basados en los 3 roles del sistema (RF-02):

- admin_global: acceso total, sin restricciones.
- admin_departamento: solo puede ver/editar tickets de SU departamento.
- operador: solo puede ver/editar los tickets que ÉL creó.
"""

from rest_framework import permissions


class TicketPermission(permissions.BasePermission):
    """
    Permiso a nivel de objeto para el modelo Ticket.
    """

    def has_permission(self, request, view):
        # Para crear (POST) o listar (GET), basta con estar autenticado.
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        user = request.user

        # Admin global: acceso total
        if user.rol == "admin_global":
            return True

        # Admin de departamento: solo tickets de su propio departamento
        if user.rol == "admin_departamento":
            return obj.departamento_id == user.departamento_id

        # Operador: solo los tickets que él mismo creó
        if user.rol == "operador":
            return obj.creado_por_id == user.id

        return False


class EsAdminGlobalOSoloLectura(permissions.BasePermission):
    """
    Para catálogos (Departamentos, Estaciones, Categorías):
    cualquier usuario autenticado puede consultarlos (GET),
    pero solo el admin_global puede crear/editar/borrar.
    """

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.rol == "admin_global"


class EsAdminGlobal(permissions.BasePermission):
    """
    Solo el admin_global puede gestionar usuarios del sistema.
    """

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.rol == "admin_global"
        )
