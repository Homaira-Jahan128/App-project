from .models      import Item, Library
from django.db.models import Q


def get_items(item_type=None, search=None):
    """
    Books/Papers list আনো।
    Same title কিন্তু different library → আলাদা আলাদা দেখাবে।
    """
    queryset = Item.objects.select_related('library', 'library__librarian').all()

    if item_type in ('book', 'paper'):
        queryset = queryset.filter(type=item_type)

    if search and search.strip():
        q = search.strip()
        queryset = queryset.filter(
            Q(title__icontains=q)  |
            Q(author__icontains=q) |
            Q(tag__icontains=q)
        )

    return queryset.order_by('-created_at')


def get_item_by_id(item_id):
    """একটা specific item আনো"""
    try:
        return (
            Item.objects
            .select_related('library', 'library__librarian')
            .get(pk=item_id)
        ), None
    except Item.DoesNotExist:
        return None, 'Book not found.'


def get_same_book_in_other_libraries(item):
    """
    Same title এর book অন্য কোন কোন library তে আছে?
    Student কে দেখাবো যাতে সে choose করতে পারে।
    """
    return Item.objects.select_related(
        'library', 'library__librarian'
    ).filter(
        title__iexact=item.title,
        type=item.type,
    ).exclude(
        pk=item.pk
    ).order_by('library__name')


def create_item(validated_data: dict, librarian):
    """নতুন book যোগ করো"""
    total_copies = validated_data.get('total_copies', 1)
    item = Item.objects.create(
        added_by=librarian,
        available_copies=total_copies,
        **validated_data
    )
    return item, None


def get_all_libraries():
    """সব libraries list"""
    return Library.objects.all().order_by('department', 'name')


def assign_librarian_to_library(library_id: int, librarian):
    """Library তে librarian assign করো"""
    try:
        library = Library.objects.get(pk=library_id)
        library.librarian = librarian
        library.save()
        return library, None
    except Library.DoesNotExist:
        return None, 'Library not found.'
    

def update_item(item, data: dict):
    """
    Book info update করো।
    Copies বাড়ালে available copies ও বাড়বে।
    Copies কমালে check করবো — active loans এর চেয়ে কম করা যাবে না।
    """
    from loans.models import Loan

    allowed_fields = [
        'title', 'author', 'tag', 'description',
        'shelf', 'total_copies',
    ]

    # Total copies change হচ্ছে কিনা
    new_total = data.get('total_copies')
    if new_total is not None:
        new_total = int(new_total)

        # Currently active loans count
        active_loans_count = Loan.objects.filter(
            item=item,
            status__in=['Active', 'Overdue'],
        ).count()

        # নতুন total কমপক্ষে active loans এর সমান হতে হবে
        if new_total < active_loans_count:
            return None, (
                f'Cannot reduce copies below {active_loans_count} '
                f'(currently {active_loans_count} active loan(s)).'
            )

        # Available copies adjust করো
        # Formula: available = total - issued
        issued = item.total_copies - item.available_copies
        new_available = max(0, new_total - issued)

        item.total_copies     = new_total
        item.available_copies = new_available

    # বাকি fields update করো
    for field in allowed_fields:
        if field == 'total_copies':
            continue  # উপরে handle করেছি
        if field in data:
            setattr(item, field, data[field])

    item.save()
    return item, None