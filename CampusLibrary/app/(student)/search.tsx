import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  useColorScheme,
  ScrollView,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Input, Card, Badge, EmptyState, LoadingSpinner } from '@/components/ui';
import Colors from '@/constants/Colors';
import { fetchBooks } from '@/services/bookService';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';
import { Book } from '@/types';

type TabType = 'book' | 'paper';

interface Suggestions {
  departmentBooks: any[];
  popularBooks:    any[];
}

export default function SearchScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [query,           setQuery]           = useState('');
  const [activeTab,       setActiveTab]       = useState<TabType>('book');
  const [books,           setBooks]           = useState<Book[]>([]);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState<string | null>(null);
  const [suggestions,     setSuggestions]     = useState<Suggestions>({
    departmentBooks: [],
    popularBooks:    [],
  });
  const [showSuggestions, setShowSuggestions] = useState(true);

  // API থেকে books আনো
  const loadBooks = useCallback(async (type: TabType, search: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBooks({ type, search: search.trim() || undefined });
      setBooks(data);
    } catch (err: any) {
      setError(err.message ?? 'Failed to load books.');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Tab বা search query বদলালে reload
  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks(activeTab, query);
    }, 400);
    return () => clearTimeout(timer);
  }, [activeTab, query, loadBooks]);

  // Suggestions load
  useEffect(() => {
    async function loadSuggestions() {
      try {
        const data = await api.get<Suggestions>(
          API_CONFIG.ENDPOINTS.SEARCH_SUGGESTIONS
        );
        setSuggestions(data);
      } catch {}
    }
    loadSuggestions();
  }, []);

  // Search করলে suggestions লুকাও
  useEffect(() => {
    setShowSuggestions(!query);
  }, [query]);

  function goToDetail(item: any) {
    router.push({
      pathname: '/(student)/detail/[id]',
      params: {
        id:                  item.id,
        type:                item.type            ?? 'book',
        title:               item.title,
        author:              item.author,
        shelf:               item.shelf           ?? '',
        description:         item.description     ?? '',
        libraryName:         item.library?.name   ?? item.libraryName ?? '',
        libraryId:           String(item.library?.id ?? item.libraryId ?? ''),
        libraryLocation:     item.library?.location ?? '',
        tag:                 item.tag             ?? '',
        availableCopies:     String(item.availableCopies ?? 0),
        totalCopies:         String(item.totalCopies     ?? 0),
        otherLibrariesJson:  JSON.stringify(item.otherLibraries ?? []),
      },
    });
  }

  // Suggestion book card
  function SuggestionCard({
    book,
    iconName,
    iconColor,
  }: {
    book:       any;
    iconName:   string;
    iconColor:  string;
  }) {
    return (
      <Card onPress={() => goToDetail(book)}>
        <View style={styles.bookRow}>
          <View
            style={[
              styles.bookIcon,
              { backgroundColor: colors.background },
            ]}
          >
            <FontAwesome name={iconName as any} size={18} color={iconColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.bookTitle, { color: colors.text }]}
              numberOfLines={1}
            >
              {book.title}
            </Text>
            <Text style={[styles.bookAuthor, { color: colors.textSecondary }]}>
              {book.author}
            </Text>
          </View>
          {book.availableCopies > 0 ? (
            <Badge
              label={`${book.availableCopies} avail.`}
              variant="success"
            />
          ) : (
            <Badge label="Unavailable" variant="error" />
          )}
        </View>
      </Card>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── Search bar ── */}
      <View style={styles.searchWrap}>
        <Input
          placeholder="Search title, author, tag..."
          value={query}
          onChangeText={setQuery}
          leftIcon={
            <FontAwesome
              name="search"
              size={15}
              color={colors.textSecondary}
            />
          }
        />

        {/* Books / Papers toggle */}
        <View
          style={[
            styles.toggleRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {(['book', 'paper'] as TabType[]).map((tab) => (
            <Pressable
              key={tab}
              style={[
                styles.toggleBtn,
                activeTab === tab && { backgroundColor: colors.primary },
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.toggleText,
                  { color: activeTab === tab ? '#fff' : colors.textSecondary },
                ]}
              >
                {tab === 'book' ? 'Books' : 'Papers'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* ── Loading ── */}
      {loading && (
        <View style={styles.loadingWrap}>
          <LoadingSpinner message="Searching..." />
        </View>
      )}

      {/* ── Error ── */}
      {error && !loading && (
        <View style={styles.errorWrap}>
          <FontAwesome name="exclamation-circle" size={32} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          <Pressable onPress={() => loadBooks(activeTab, query)}>
            <Text style={[styles.retryText, { color: colors.primary }]}>
              Tap to retry
            </Text>
          </Pressable>
        </View>
      )}

      {/* ── Content ── */}
      {!loading && !error && (
        <FlatList
          data={books}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}

          // Suggestions — search না করলে দেখাবে
          ListHeaderComponent={
            showSuggestions ? (
              <View>
                {/* Department books */}
                {suggestions.departmentBooks.length > 0 && (
                  <>
                    <Text
                      style={[
                        styles.suggestLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      FROM YOUR DEPARTMENT
                    </Text>
                    {suggestions.departmentBooks.slice(0, 3).map((book) => (
                      <SuggestionCard
                        key={book.id}
                        book={book}
                        iconName="book"
                        iconColor={colors.primary}
                      />
                    ))}
                  </>
                )}

                {/* Popular books */}
                {suggestions.popularBooks.length > 0 && (
                  <>
                    <Text
                      style={[
                        styles.suggestLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      POPULAR RIGHT NOW
                    </Text>
                    {suggestions.popularBooks.slice(0, 3).map((book) => (
                      <SuggestionCard
                        key={book.id}
                        book={book}
                        iconName="fire"
                        iconColor={colors.error}
                      />
                    ))}
                  </>
                )}

                {/* Search করতে বলো */}
                {suggestions.departmentBooks.length === 0 &&
                  suggestions.popularBooks.length === 0 && (
                    <Text
                      style={[
                        styles.suggestLabel,
                        { color: colors.textSecondary, textAlign: 'center', marginTop: 8 },
                      ]}
                    >
                      Start typing to search books
                    </Text>
                  )}
              </View>
            ) : null
          }

          ListEmptyComponent={
            !showSuggestions ? (
              <EmptyState
                icon="search"
                title={
                  query
                    ? `No results for "${query}"`
                    : `No ${activeTab === 'book' ? 'books' : 'papers'} found`
                }
                message="Try a different search term."
              />
            ) : null
          }

          renderItem={({ item }) => (
            <Card onPress={() => goToDetail(item)}>
              <View style={styles.bookRow}>
                <View
                  style={[
                    styles.bookIcon,
                    { backgroundColor: colors.background },
                  ]}
                >
                  <FontAwesome
                    name={item.type === 'paper' ? 'file-text-o' : 'book'}
                    size={22}
                    color={
                      item.availableCopies > 0
                        ? colors.secondary
                        : colors.primaryLight
                    }
                  />
                </View>
                <View style={styles.bookInfo}>
                  <Text
                    style={[styles.bookTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[styles.bookAuthor, { color: colors.textSecondary }]}
                  >
                    {item.author}
                  </Text>
                  <View style={styles.badgeRow}>
                    <Badge
                      label={
                        item.availableCopies > 0
                          ? `${item.availableCopies} Available`
                          : 'Not Available'
                      }
                      variant={item.availableCopies > 0 ? 'success' : 'error'}
                    />
                    {item.tag ? (
                      <Badge label={item.tag} variant="info" />
                    ) : null}
                  </View>
                </View>
                <FontAwesome
                  name="chevron-right"
                  size={12}
                  color={colors.textSecondary}
                />
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1 },
  searchWrap:  { paddingHorizontal: 16, paddingTop: 12 },
  toggleRow: {
    flexDirection:   'row',
    borderRadius:    25,
    borderWidth:     1.5,
    padding:         4,
    marginBottom:    14,
  },
  toggleBtn: {
    flex:            1,
    paddingVertical: 9,
    borderRadius:    20,
    alignItems:      'center',
  },
  toggleText:  { fontSize: 14, fontWeight: '700' },
  list:        { paddingHorizontal: 16, paddingBottom: 24 },
  loadingWrap: { flex: 1, justifyContent: 'center' },
  errorWrap: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    padding:        32,
    gap:            12,
  },
  errorText:   { fontSize: 14, textAlign: 'center' },
  retryText:   { fontSize: 14, fontWeight: '700' },
  suggestLabel: {
    fontSize:      10,
    fontWeight:    '700',
    letterSpacing: 0.8,
    marginBottom:  8,
    marginTop:     12,
    paddingHorizontal: 4,
  },
  bookRow:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bookIcon: {
    width:          48,
    height:         58,
    borderRadius:   10,
    alignItems:     'center',
    justifyContent: 'center',
  },
  bookInfo:   { flex: 1 },
  bookTitle:  { fontSize: 14, fontWeight: '800', marginBottom: 3 },
  bookAuthor: { fontSize: 12, marginBottom: 7 },
  badgeRow:   { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
});