from .models      import Item, Library
from django.db.models import Q


def get_items(item_type=None, search=None, department=None):
    """Books/Papers list — librarian reference ছাড়া"""

    # select_related এ শুধু library — librarian ManyToMany তাই আলাদা
    queryset = Item.objects.select_related('library').all()

    if item_type in ('book', 'paper'):
        queryset = queryset.filter(type=item_type)

    if department:
        queryset = queryset.filter(
            library__department__iexact=department
        )

    if search and search.strip():
        q = search.strip()
        queryset = queryset.filter(
            Q(title__icontains=q)  |
            Q(author__icontains=q) |
            Q(tag__icontains=q)
        )

    return queryset.order_by('-created_at')


def get_item_by_id(item_id):
    try:
        return Item.objects.select_related('library').get(pk=item_id), None
    except Item.DoesNotExist:
        return None, 'Book not found.'


def get_same_book_in_other_libraries(item):
    return Item.objects.select_related(
        'library'
    ).filter(
        title__iexact=item.title,
        type=item.type,
    ).exclude(pk=item.pk).order_by('library__name')


def create_item(validated_data: dict, librarian):
    total_copies = validated_data.get('total_copies', 1)
    item = Item.objects.create(
        added_by=librarian,
        available_copies=total_copies,
        **validated_data
    )
    return item, None


def update_item(item, data: dict):
    from loans.models import Loan

    allowed_fields = ['title', 'author', 'tag', 'description', 'shelf', 'total_copies']
    new_total = data.get('total_copies')

    if new_total is not None:
        new_total = int(new_total)
        active_loans_count = Loan.objects.filter(
            item=item,
            status__in=['Active', 'Overdue'],
        ).count()
        if new_total < active_loans_count:
            return None, (
                f'Cannot reduce copies below {active_loans_count} active loan(s).'
            )
        issued            = item.total_copies - item.available_copies
        item.total_copies     = new_total
        item.available_copies = max(0, new_total - issued)

    for field in allowed_fields:
        if field == 'total_copies':
            continue
        if field in data:
            setattr(item, field, data[field])

    item.save()
    return item, None


def get_all_libraries():
    return Library.objects.all().order_by('type', 'department')