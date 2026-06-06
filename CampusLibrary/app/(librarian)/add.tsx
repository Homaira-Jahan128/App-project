import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  useColorScheme,
  Pressable,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Input, Button, Card, Badge } from '@/components/ui';
import Colors from '@/constants/Colors';
import { fetchBooks } from '@/services/bookService';
import { Book, ItemType } from '@/types';
import { createBook } from '@/services/bookService';
import { AppError } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

type ScreenTab = 'add' | 'search';

export default function AddBooksScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  // ── Tab state ──────────────────────────────────────────
  const [tab, setTab] = useState<ScreenTab>('search');

  // ── Search state ───────────────────────────────────────
  const [searchQuery, setSearchQuery]   = useState('');
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // ── Add form state ─────────────────────────────────────
  const [itemType,    setItemType]    = useState<ItemType>('book');
  const [title,       setTitle]       = useState('');
  const [author,      setAuthor]      = useState('');
  const [description, setDescription] = useState('');
  const [shelf,       setShelf]       = useState('');
  const [copies,      setCopies]      = useState('1');
  const [saving,      setSaving]      = useState(false);

  

  // ── Load books from API ─────────────────────────────────
  const loadBooks = useCallback(async (query: string) => {
    setSearchLoading(true);
    try {
      const data = await fetchBooks({
        search: query.trim() || undefined,
      });
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  // Debounce search
  useEffect(() => {
    if (tab !== 'search') return;
    const timer = setTimeout(() => loadBooks(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery, tab, loadBooks]);

  // Tab switch এ load
  useEffect(() => {
    if (tab === 'search') loadBooks('');
  }, [tab]);

  // ── Handle add ─────────────────────────────────────────
  const { user } = useAuth();

async function handleAdd() {
  if (!title.trim() || !author.trim() || !shelf.trim()) {
    Alert.alert('Error', 'Title, author and shelf are required.');
    return;
  }

  const totalNum = parseInt(copies, 10);
  if (isNaN(totalNum) || totalNum < 1) {
    Alert.alert('Error', 'Please enter a valid number of copies.');
    return;
  }

  setSaving(true);
  try {
    // Library ID দরকার — librarian এর managed library থেকে নেবো
    // এখন default 1 দিচ্ছি, পরে librarian এর library
    // automatically pick হবে backend থেকে
    await createBook({
      type:         itemType,
      title:        title.trim(),
      author:       author.trim(),
      description:  description.trim(),
      shelf:        shelf.trim(),
      total_copies: totalNum,
      tag:          '',
      library:      1, // Backend এ librarian এর library automatically assign হবে
    });

    Alert.alert('Success! ✓', `"${title}" added to the library!`);
    // Form clear করো
    setTitle(''); setAuthor(''); setDescription('');
    setShelf(''); setCopies('1');
    // Search tab এ নিয়ে যাও — নতুন book দেখাবে
    setTab('search');
    loadBooks('');
  } catch (err) {
    const msg = err instanceof AppError
      ? err.message
      : 'Failed to add book. Please try again.';
    Alert.alert('Error', msg);
  } finally {
    setSaving(false);
  }
}

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      {/* ── Toggle: Add New / Search ── */}
      <View style={styles.tabWrap}>
        <View
          style={[
            styles.toggleRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {(['search', 'add'] as ScreenTab[]).map((t) => (
            <Pressable
              key={t}
              style={[
                styles.toggleBtn,
                tab === t && { backgroundColor: colors.primary },
              ]}
              onPress={() => setTab(t)}
            >
              <Text
                style={[
                  styles.toggleText,
                  { color: tab === t ? '#fff' : colors.textSecondary },
                ]}
              >
                {t === 'add' ? 'Add New' : 'Search'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ════ SEARCH TAB ════ */}
        {tab === 'search' && (
          <>
            <Input
              placeholder="Search by title or author..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              leftIcon={
                <FontAwesome
                  name="search"
                  size={15}
                  color={colors.textSecondary}
                />
              }
            />

            {searchLoading && (
              <View style={styles.loadingWrap}>
                <FontAwesome
                  name="spinner"
                  size={20}
                  color={colors.textSecondary}
                />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Loading...
                </Text>
              </View>
            )}

            {!searchLoading && searchResults.length === 0 && (
              <View style={styles.emptyWrap}>
                <FontAwesome name="book" size={36} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {searchQuery ? `No results for "${searchQuery}"` : 'No books found'}
                </Text>
              </View>
            )}

            {searchResults.map((book) => (
              <Card
                key={book.id}
                onPress={() =>
                  router.push({
                    pathname: '../(librarian)/book-detail/[id]',
                    params: {
                      id:              book.id,
                      type:            book.type            ?? 'book',
                      title:           book.title,
                      author:          book.author,
                      shelf:           book.shelf           ?? '',
                      description:     book.description     ?? '',
                      libraryName:     book.libraryName      ?? '',
                      tag:             book.tag              ?? '',
                      availableCopies: String(book.availableCopies ?? 0),
                      totalCopies:     String(book.totalCopies     ?? 0),
                    },
                  })
                }
              >
                <View style={styles.bookRow}>
                  {/* Icon */}
                  <View
                    style={[
                      styles.bookIcon,
                      { backgroundColor: colors.background },
                    ]}
                  >
                    <FontAwesome
                      name={book.type === 'paper' ? 'file-text-o' : 'book'}
                      size={20}
                      color={colors.primary}
                    />
                  </View>

                  {/* Info */}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.bookTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {book.title}
                    </Text>
                    <Text
                      style={[styles.bookAuthor, { color: colors.textSecondary }]}
                    >
                      {book.author}
                    </Text>
                    <View style={styles.badgeRow}>
                      <Badge
                        label={
                          book.availableCopies > 0
                            ? `${book.availableCopies} available`
                            : 'Not available'
                        }
                        variant={book.availableCopies > 0 ? 'success' : 'error'}
                      />
                    </View>
                  </View>

                  {/* Total copies */}
                  <View style={styles.copiesWrap}>
                    <Text
                      style={[styles.copiesNum, { color: colors.primary }]}
                    >
                      {book.totalCopies}
                    </Text>
                    <Text
                      style={[
                        styles.copiesLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Total
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        {/* ════ ADD NEW TAB ════ */}
        {tab === 'add' && (
          <Card>
            {/* Book / Research Paper toggle */}
            <View style={styles.typeRow}>
              {(['book', 'paper'] as ItemType[]).map((t) => (
                <Pressable
                  key={t}
                  style={[
                    styles.typeBtn,
                    {
                      borderColor:
                        itemType === t ? colors.primary : colors.border,
                      backgroundColor:
                        itemType === t
                          ? colors.primary + '14'
                          : colors.background,
                    },
                  ]}
                  onPress={() => setItemType(t)}
                >
                  <Text
                    style={{
                      color:      itemType === t ? colors.primary : colors.textSecondary,
                      fontWeight: '700',
                      fontSize:   13,
                    }}
                  >
                    {t === 'book' ? '📚 Book' : '📄 Research Paper'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Input
              label="Title *"
              placeholder={
                itemType === 'book'
                  ? 'e.g. Introduction to Algorithms'
                  : 'e.g. Attention Is All You Need'
              }
              value={title}
              onChangeText={setTitle}
            />
            <Input
              label="Author *"
              placeholder="e.g. Thomas H. Cormen"
              value={author}
              onChangeText={setAuthor}
            />
            <Input
              label="Description"
              placeholder="Brief description..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              style={{ height: 80, paddingTop: 12 }}
            />

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Shelf Location *"
                  placeholder="e.g. A-4"
                  value={shelf}
                  onChangeText={setShelf}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Total Copies"
                  placeholder="e.g. 5"
                  value={copies}
                  onChangeText={setCopies}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <Button
              label="Save Book"
              onPress={handleAdd}
              loading={saving}
            />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabWrap: { paddingHorizontal: 16, paddingTop: 12 },
  toggleRow: {
    flexDirection:   'row',
    borderRadius:    25,
    borderWidth:     1.5,
    padding:         4,
    marginBottom:    4,
  },
  toggleBtn: {
    flex:            1,
    paddingVertical: 9,
    borderRadius:    20,
    alignItems:      'center',
  },
  toggleText:  { fontSize: 14, fontWeight: '700' },
  scroll:      { padding: 16, paddingBottom: 40 },
  typeRow:     { flexDirection: 'row', gap: 10, marginBottom: 16 },
  typeBtn: {
    flex:            1,
    paddingVertical: 11,
    borderRadius:    12,
    borderWidth:     1.5,
    alignItems:      'center',
  },
  twoCol:    { flexDirection: 'row', gap: 10 },
  bookRow:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bookIcon: {
    width:          46,
    height:         46,
    borderRadius:   12,
    alignItems:     'center',
    justifyContent: 'center',
  },
  bookTitle:   { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  bookAuthor:  { fontSize: 12 },
  badgeRow:    { flexDirection: 'row', gap: 6, marginTop: 5 },
  copiesWrap:  { alignItems: 'center', minWidth: 44 },
  copiesNum:   { fontSize: 20, fontWeight: '900' },
  copiesLabel: { fontSize: 10, fontWeight: '600' },
  loadingWrap: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            10,
    padding:        24,
  },
  loadingText: { fontSize: 14 },
  emptyWrap: {
    alignItems:    'center',
    paddingTop:    40,
    gap:           12,
  },
  emptyText: { fontSize: 14 },
});