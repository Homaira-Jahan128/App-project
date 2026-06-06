from rest_framework import serializers
from .models        import Item, Library


class LibrarySerializer(serializers.ModelSerializer):
    """Library info — book detail এ দেখাবে"""

    librarian_name = serializers.SerializerMethodField()

    class Meta:
        model  = Library
        fields = ['id', 'name', 'department', 'location', 'type', 'librarian_name']

    def get_librarian_name(self, obj):
        if obj.librarian:
            return obj.librarian.name
        return None

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['librarianName'] = data.pop('librarian_name')
        return data


class ItemSerializer(serializers.ModelSerializer):
    """Single book/paper info"""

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
        # camelCase convert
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
    """
    Same book কিন্তু different library তে আছে
    এই serializer দিয়ে grouped result পাঠাবো
    """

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
    """নতুন book যোগ করার সময়"""

    class Meta:
        model  = Item
        fields = [
            'type', 'title', 'author', 'tag',
            'description', 'shelf', 'total_copies', 'library',
        ]