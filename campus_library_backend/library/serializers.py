from rest_framework import serializers
from .models        import Item, Library


class LibrarySerializer(serializers.ModelSerializer):
    """Library info"""

    librarian_name = serializers.SerializerMethodField()
    librarian_names = serializers.SerializerMethodField()

    class Meta:
        model  = Library
        fields = [
            'id', 'name', 'department', 'location',
            'type', 'librarian_name', 'librarian_names',
        ]

    def get_librarian_name(self, obj):
        """Backward compat — প্রথম librarian এর নাম"""
        first = obj.librarians.first()
        return first.name if first else None

    def get_librarian_names(self, obj):
        """সব librarians এর নাম"""
        return [u.name for u in obj.librarians.all()]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['librarianName']  = data.pop('librarian_name')
        data['librarianNames'] = data.pop('librarian_names')
        return data


class ItemSerializer(serializers.ModelSerializer):
    """Single book/paper"""

    library_name       = serializers.CharField(source='library.name',       read_only=True)
    library_id         = serializers.IntegerField(source='library.id',       read_only=True)
    library_department = serializers.CharField(source='library.department',  read_only=True)
    library_type       = serializers.CharField(source='library.type',        read_only=True)
    library_location   = serializers.CharField(source='library.location',    read_only=True)

    class Meta:
        model  = Item
        fields = [
            'id', 'type', 'title', 'author', 'tag',
            'description', 'shelf', 'total_copies',
            'available_copies', 'library_name', 'library_id',
            'library_department', 'library_type', 'library_location',
            'created_at',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['totalCopies']       = data.pop('total_copies')
        data['availableCopies']   = data.pop('available_copies')
        data['libraryName']       = data.pop('library_name')
        data['libraryId']         = data.pop('library_id')
        data['libraryDepartment'] = data.pop('library_department')
        data['libraryType']       = data.pop('library_type')
        data['libraryLocation']   = data.pop('library_location')
        data['addedAt']           = data.pop('created_at')
        return data


class ItemWithLibrariesSerializer(serializers.ModelSerializer):
    """Book with library info"""

    library = LibrarySerializer(read_only=True)

    class Meta:
        model  = Item
        fields = [
            'id', 'type', 'title', 'author', 'tag',
            'description', 'shelf', 'total_copies',
            'available_copies', 'library', 'created_at',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['totalCopies']     = data.pop('total_copies')
        data['availableCopies'] = data.pop('available_copies')
        data['addedAt']         = data.pop('created_at')
        return data


class CreateItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Item
        fields = ['type', 'title', 'author', 'tag', 'description', 'shelf', 'total_copies', 'library']