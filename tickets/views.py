from rest_framework import viewsets, filters, permissions
from .models import (
    Departamento,
    Estacion,
    Categoria,
    Usuario,
    Ticket,
    ComentarioTicket,
    HistorialTicket,
    Notificacion,
)
from .serializers import (
    DepartamentoSerializer,
    EstacionSerializer,
    CategoriaSerializer,
    UsuarioSerializer,
    TicketSerializer,
    ComentarioTicketSerializer,
    HistorialTicketSerializer,
    NotificacionSerializer,
)
from .permissions import TicketPermission, EsAdminGlobalOSoloLectura, EsAdminGlobal


class DepartamentoViewSet(viewsets.ModelViewSet):
    queryset = Departamento.objects.all()
    serializer_class = DepartamentoSerializer
    permission_classes = [EsAdminGlobalOSoloLectura]


class EstacionViewSet(viewsets.ModelViewSet):
    queryset = Estacion.objects.all()
    serializer_class = EstacionSerializer
    permission_classes = [EsAdminGlobalOSoloLectura]


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.select_related("departamento").all()
    serializer_class = CategoriaSerializer
    permission_classes = [EsAdminGlobalOSoloLectura]


class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.select_related("departamento").all()
    serializer_class = UsuarioSerializer
    permission_classes = [EsAdminGlobal]


class TicketViewSet(viewsets.ModelViewSet):
    serializer_class = TicketSerializer
    permission_classes = [TicketPermission]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["titulo", "descripcion"]
    ordering_fields = ["fecha_registro", "prioridad", "estado"]

    def get_queryset(self):
        """
        Cada rol ve un subconjunto distinto de tickets (RF-02):
        - admin_global: todos
        - admin_departamento: solo los de su departamento
        - operador: solo los que él creó
        """
        user = self.request.user
        base = Ticket.objects.select_related(
            "categoria", "departamento", "estacion", "creado_por"
        ).prefetch_related("comentarios", "historial")

        if not user.is_authenticated:
            return base.none()
        if user.rol == "admin_global":
            return base.all()
        if user.rol == "admin_departamento":
            return base.filter(departamento=user.departamento)
        return base.filter(creado_por=user)

    def perform_create(self, serializer):
        # El creador del ticket siempre es el usuario logueado,
        # nunca un valor que venga en el body de la petición.
        serializer.save(creado_por=self.request.user)


class ComentarioTicketViewSet(viewsets.ModelViewSet):
    queryset = ComentarioTicket.objects.select_related("usuario", "ticket").all()
    serializer_class = ComentarioTicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)


class HistorialTicketViewSet(viewsets.ReadOnlyModelViewSet):
    # Solo lectura: el historial se genera solo, nadie lo captura a mano.
    queryset = HistorialTicket.objects.select_related("usuario", "ticket").all()
    serializer_class = HistorialTicketSerializer
    permission_classes = [permissions.IsAuthenticated]


class NotificacionViewSet(viewsets.ReadOnlyModelViewSet):
    # Solo lectura: las notificaciones las genera el sistema solo.
    serializer_class = NotificacionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Cada usuario solo ve sus propias notificaciones.
        user = self.request.user
        if user.rol == "admin_global":
            return Notificacion.objects.select_related("usuario", "ticket").all()
        return Notificacion.objects.select_related("usuario", "ticket").filter(usuario=user)


from rest_framework.views import APIView
from rest_framework.response import Response


class MeView(APIView):
    """
    Devuelve los datos del usuario autenticado (a partir de su token).
    Lo usa el frontend justo despues del login para saber el rol.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UsuarioSerializer(request.user)
        return Response(serializer.data)
