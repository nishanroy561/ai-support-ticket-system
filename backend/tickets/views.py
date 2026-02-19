from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Ticket
from .serializers import TicketSerializer

class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer

    def get_queryset(self):
        queryset = Ticket.objects.all().order_by('-created_at')
        
        # Filtering
        category = self.request.query_params.get('category')
        priority = self.request.query_params.get('priority')
        status = self.request.query_params.get('status')
        search_query = self.request.query_params.get('search')

        if category:
            queryset = queryset.filter(category=category)
        
        if priority:
            queryset = queryset.filter(priority=priority)
            
        if status:
            queryset = queryset.filter(status=status)

        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) |
                Q(description__icontains=search_query)
            )

        return queryset

    @action(detail=False, methods=['get'])
    def stats(self, request):
        from django.db.models import Count, Avg, F
        from django.db.models.functions import TruncDay
        
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status='open').count()
        
        # Priority Breakdown
        priority_breakdown = Ticket.objects.values('priority').annotate(count=Count('id'))
        
        # Category Breakdown
        category_breakdown = Ticket.objects.values('category').annotate(count=Count('id'))
        
        # Avg tickets per day
        # 1. Truncate to day
        # 2. Group by day and count
        # 3. Aggregate average of counts
        daily_counts = Ticket.objects.annotate(
            date=TruncDay('created_at')
        ).values('date').annotate(
            daily_count=Count('id')
        ).aggregate(
            avg_per_day=Avg('daily_count')
        )
        
        return Response({
            'total_tickets': total_tickets,
            'open_tickets': open_tickets,
            'avg_tickets_per_day': daily_counts['avg_per_day'] or 0,
            'priority_breakdown': priority_breakdown,
            'category_breakdown': category_breakdown,
        })

    @action(detail=False, methods=['post'])
    def classify(self, request):
        from django.core.cache import cache
        import time

        # ── Rate limiting ────────────────────────────────────────────────────
        # 1) Per-IP: max 3 requests per minute
        ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR', 'unknown'))
        ip = ip.split(',')[0].strip()
        ip_key = f'classify_ip_{ip}'
        ip_calls = cache.get(ip_key, 0)
        if ip_calls >= 3:
            return Response(
                {'error': 'Rate limit exceeded. Please wait a minute before classifying again.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        # 2) Global: max 50 requests per day (protect the free-tier API quota)
        today = __import__('datetime').date.today().isoformat()
        global_key = f'classify_global_{today}'
        global_calls = cache.get(global_key, 0)
        if global_calls >= 50:
            return Response(
                {'error': 'Daily AI classification limit reached. Please set category manually.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
        # ────────────────────────────────────────────────────────────────────

        description = request.data.get('description')
        if not description:
            return Response(
                {'error': 'Description is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        from .utils import classify_text
        import logging
        logger = logging.getLogger(__name__)

        try:
            result = classify_text(description)

            if result and result.get('suggested_category') and result.get('suggested_priority'):
                # Increment rate-limit counters only on successful LLM call
                cache.set(ip_key, ip_calls + 1, timeout=60)
                cache.set(global_key, global_calls + 1, timeout=86400)
                return Response(result)
            else:
                logger.warning("LLM returned empty/invalid result — sending null fallback")
                return Response({
                    'suggested_category': None,
                    'suggested_priority': None,
                })

        except Exception as e:
            logger.error(f"LLM Classification failed: {e}")
            return Response({
                'suggested_category': None,
                'suggested_priority': None,
            })

