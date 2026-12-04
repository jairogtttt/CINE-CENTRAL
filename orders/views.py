from decimal import Decimal
from django.db import transaction
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from catalog.models import Product
from .models import Order, OrderItem
from .serializers import LoginSerializer, UserSerializer, OrderSerializer

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            "token": token.key,
            "user": UserSerializer(user).data
        }, status=status.HTTP_200_OK)

class OrderListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        pedidos = Order.objects.filter(user=request.user).prefetch_related("items__product")
        return Response(OrderSerializer(pedidos, many=True).data, status=status.HTTP_200_OK)

    def post(self, request):
        raw_items = request.data.get("items", [])
        if not raw_items or not isinstance(raw_items, list):
            return Response({"detail": "El carrito está vacío. Agrega al menos un producto."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            total_calculado = Decimal("0.00")
            lineas_validadas = []

            for entry in raw_items:
                prod_id = entry.get("product_id")
                qty = int(entry.get("quantity", 0))
                if qty <= 0:
                    return Response({"detail": "La cantidad debe ser mayor a cero."}, status=status.HTTP_400_BAD_REQUEST)

                try:
                    producto = Product.objects.select_for_update().get(pk=prod_id)
                except Product.DoesNotExist:
                    return Response({"detail": f"El producto #{prod_id} no existe."}, status=status.HTTP_404_NOT_FOUND)

                if producto.stock < qty:
                    return Response({
                        "detail": f"Stock insuficiente para \"{producto.name}\". Disponible: {producto.stock} unidad(es), solicitado: {qty}."
                    }, status=status.HTTP_400_BAD_REQUEST)

                lineas_validadas.append((producto, qty, producto.price))
                total_calculado += producto.price * qty

            pedido = Order.objects.create(
                user=request.user,
                status="creado",
                total=total_calculado
            )

            for producto, qty, precio_momento in lineas_validadas:
                OrderItem.objects.create(
                    order=pedido,
                    product=producto,
                    quantity=qty,
                    unit_price=precio_momento
                )
                producto.stock -= qty
                producto.save(update_fields=["stock"])

        return Response(OrderSerializer(pedido).data, status=status.HTTP_201_CREATED)
