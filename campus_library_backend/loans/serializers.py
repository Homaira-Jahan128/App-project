from rest_framework import serializers
from .models        import Loan, LoanRequest


class LoanSerializer(serializers.ModelSerializer):
    """Student এর active loans"""

    book_title   = serializers.CharField(source='item.title',            read_only=True)
    book_author  = serializers.CharField(source='item.author',           read_only=True)
    book_type    = serializers.CharField(source='item.type',             read_only=True)
    book_shelf   = serializers.CharField(source='item.shelf',            read_only=True)
    book_library = serializers.CharField(source='item.library.name',     read_only=True)

    class Meta:
        model  = Loan
        fields = [
            'id', 'book_title', 'book_author', 'book_type',
            'book_shelf', 'book_library', 'borrow_date',
            'due_date', 'return_date', 'status',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # camelCase এ convert করো
        data['bookTitle']   = data.pop('book_title')
        data['bookAuthor']  = data.pop('book_author')
        data['bookType']    = data.pop('book_type')
        data['bookShelf']   = data.pop('book_shelf')
        data['bookLibrary'] = data.pop('book_library')
        data['borrowDate']  = data.pop('borrow_date')
        data['dueDate']     = data.pop('due_date')
        data['returnDate']  = data.pop('return_date')
        return data


class LoanRequestSerializer(serializers.ModelSerializer):
    """Librarian এর request list"""

    user_name       = serializers.CharField(source='user.name',        read_only=True)
    user_roll       = serializers.CharField(source='user.roll_number', read_only=True)
    user_department = serializers.CharField(source='user.department',  read_only=True)
    book_title      = serializers.CharField(source='item.title',       read_only=True)
    book_type       = serializers.CharField(source='item.type',        read_only=True)

    class Meta:
        model  = LoanRequest
        fields = [
            'id', 'user_name', 'user_roll', 'user_department',
            'book_title', 'book_type', 'duration_days',
            'status', 'requested_at',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['userName']      = data.pop('user_name')
        data['userRoll']      = data.pop('user_roll')
        data['userDepartment'] = data.pop('user_department')
        data['bookTitle']     = data.pop('book_title')
        data['bookType']      = data.pop('book_type')
        data['durationDays']  = data.pop('duration_days')
        data['requestedAt']   = data.pop('requested_at')
        return data


class CreateLoanRequestSerializer(serializers.Serializer):
    """Student এর নতুন request"""

    bookId       = serializers.IntegerField()
    durationDays = serializers.IntegerField(min_value=1, max_value=30)

class CreateLoanRequestSerializer(serializers.Serializer):
    """Student এর নতুন request — libraryId যোগ হলো"""

    bookId       = serializers.IntegerField()
    durationDays = serializers.IntegerField(min_value=1, max_value=30)
    libraryId    = serializers.IntegerField(required=False, allow_null=True)

    from rest_framework import serializers
from .models        import Loan, LoanRequest
from decimal        import Decimal


class LoanSerializer(serializers.ModelSerializer):
    """Student এর loan — fine info সহ"""

    book_title      = serializers.CharField(source='item.title',        read_only=True)
    book_author     = serializers.CharField(source='item.author',       read_only=True)
    book_type       = serializers.CharField(source='item.type',         read_only=True)
    book_shelf      = serializers.CharField(source='item.shelf',        read_only=True)
    book_library    = serializers.CharField(source='item.library.name', read_only=True)
    days_overdue    = serializers.IntegerField(read_only=True)
    calculated_fine = serializers.DecimalField(
        max_digits=8, decimal_places=2, read_only=True
    )

    class Meta:
        model  = Loan
        fields = [
            'id', 'book_title', 'book_author', 'book_type',
            'book_shelf', 'book_library', 'borrow_date',
            'due_date', 'return_date', 'status',
            'fine_amount', 'fine_paid',
            'days_overdue', 'calculated_fine',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['bookTitle']      = data.pop('book_title')
        data['bookAuthor']     = data.pop('book_author')
        data['bookType']       = data.pop('book_type')
        data['bookShelf']      = data.pop('book_shelf')
        data['bookLibrary']    = data.pop('book_library')
        data['borrowDate']     = data.pop('borrow_date')
        data['dueDate']        = data.pop('due_date')
        data['returnDate']     = data.pop('return_date')
        data['fineAmount']     = str(data.pop('fine_amount', '0.00'))
        data['finePaid']       = data.pop('fine_paid')
        data['daysOverdue']    = data.pop('days_overdue')
        data['calculatedFine'] = str(data.pop('calculated_fine', '0.00'))
        return data


class LoanRequestSerializer(serializers.ModelSerializer):
    """Librarian এর request list"""

    user_name        = serializers.CharField(source='user.name',        read_only=True)
    user_roll        = serializers.CharField(source='user.roll_number', read_only=True)
    user_department  = serializers.CharField(source='user.department',  read_only=True)
    book_title       = serializers.CharField(source='item.title',       read_only=True)
    book_type        = serializers.CharField(source='item.type',        read_only=True)
    library_name     = serializers.CharField(source='item.library.name', read_only=True)

    class Meta:
        model  = LoanRequest
        fields = [
            'id', 'user_name', 'user_roll', 'user_department',
            'book_title', 'book_type', 'library_name',
            'duration_days', 'status', 'requested_at',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['userName']       = data.pop('user_name')
        data['userRoll']       = data.pop('user_roll')
        data['userDepartment'] = data.pop('user_department')
        data['bookTitle']      = data.pop('book_title')
        data['bookType']       = data.pop('book_type')
        data['libraryName']    = data.pop('library_name')
        data['durationDays']   = data.pop('duration_days')
        data['requestedAt']    = data.pop('requested_at')
        return data


class CreateLoanRequestSerializer(serializers.Serializer):
    """Student এর নতুন request"""
    bookId       = serializers.IntegerField()
    durationDays = serializers.IntegerField(min_value=1, max_value=30)
    libraryId    = serializers.IntegerField(required=False, allow_null=True)