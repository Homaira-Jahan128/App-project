import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Pressable,
  useColorScheme,
} from 'react-native';
import { useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import { useLoans } from '@/contexts/LoanContext';
import { Button, Badge, Card } from '@/components/ui';
import { AppError } from '@/services/api';
import { addDaysToToday, formatDate } from '@/utils/date';
import Colors from '@/constants/Colors';
import { APP_CONFIG } from '@/constants/Config';

export default function BookDetailScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { requestBook } = useLoans();

  // URL params থেকে book info নেওয়া
  const {
    id, type, title, author,
    shelf, description, libraryName,
    libraryId, libraryLocation,
    tag, availableCopies, totalCopies,
    otherLibrariesJson,
  } = useLocalSearchParams<{
    id:                 string;
    type:               string;
    title:              string;
    author:             string;
    shelf:              string;
    description:        string;
    libraryName:        string;
    libraryId:          string;
    libraryLocation:    string;
    tag:                string;
    availableCopies:    string;
    totalCopies:        string;
    otherLibrariesJson: string;
  }>();

  // Other libraries parse করো
  const otherLibraries = (() => {
    try {
      return otherLibrariesJson ? JSON.parse(otherLibrariesJson) : [];
    } catch {
      return [];
    }
  })();

  const available = parseInt(availableCopies ?? '0', 10);
  const total     = parseInt(totalCopies ?? '0', 10);

  // Default: এই book এর library select করা
  const [selectedLibraryId, setSelectedLibraryId] = useState(libraryId ?? '');
  const [selectedLibraryName, setSelectedLibraryName] = useState(libraryName ?? '');
  const [selectedAvailable, setSelectedAvailable]   = useState(available);
  const [duration,  setDuration]  = useState(APP_CONFIG.DEFAULT_LOAN_DURATION);
  const [loading,   setLoading]   = useState(false);

  const returnDate    = addDaysToToday(duration);
  const returnDateStr = formatDate(returnDate);

  // সব available libraries — এই library + অন্য libraries
  const allLibraries = [
    {
      id:              libraryId,
      name:            libraryName,
      availableCopies: available,
      shelf:           shelf,
      location:        libraryLocation,
    },
    ...otherLibraries.map((ol: any) => ({
      id:              String(ol.id),
      name:            ol.library?.name ?? '',
      availableCopies: ol.availableCopies ?? 0,
      shelf:           ol.shelf ?? '',
      location:        ol.library?.location ?? '',
    })),
  ].filter(l => l.id); // null/undefined বাদ দাও

  const isSelectedAvailable = selectedAvailable > 0;

  async function handleRequest() {
    if (!isSelectedAvailable) return;

    setLoading(true);
    try {
      await requestBook(id, duration, selectedLibraryId);
      Alert.alert(
        'Request Sent! ',
        `Your request for "${title}" from ${selectedLibraryName} has been submitted.\n\nReturn by: ${returnDateStr}`,
        [
          {
            text:    'View My Books',
            onPress: () => router.push('/(student)/loan'),
          },
        ]
      );
    } catch (err) {
      const msg =
        err instanceof AppError ? err.message : 'Request failed.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero ── */}
      <LinearGradient
        colors={[colors.primary, colors.primaryLight]}
        style={styles.hero}
      >
        <FontAwesome
          name={type === 'paper' ? 'file-text' : 'book'}
          size={60}
          color="rgba(255,255,255,0.9)"
        />
      </LinearGradient>

      <View
        style={[
          styles.content,
          { backgroundColor: colors.background },
        ]}
      >
        {/* Title & Author */}
        <Text style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[styles.author, { color: colors.textSecondary }]}>
          By {author}
        </Text>

        {/* Tags */}
        <View style={styles.tagRow}>
          {tag ? <Badge label={tag} variant="info" /> : null}
        </View>

        {/* Description */}
        <Card style={{ marginTop: 12, marginBottom: 12 }}>
          <Text
            style={[styles.descLabel, { color: colors.textSecondary }]}
          >
            DESCRIPTION
          </Text>
          <Text style={[styles.descText, { color: colors.text }]}>
            {description}
          </Text>
        </Card>

        {/* ── Library Selector ── */}
        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          Available In
        </Text>
        <Text
          style={[styles.sectionSub, { color: colors.textSecondary }]}
        >
          Select which library to request from
        </Text>

        {allLibraries.map((lib) => {
          const isSelected = selectedLibraryId === lib.id;
          const isAvail    = lib.availableCopies > 0;

          return (
            <Pressable
              key={lib.id}
              style={[
                styles.libraryCard,
                {
                  borderColor: isSelected
                    ? colors.primary
                    : colors.border,
                  backgroundColor: isSelected
                    ? colors.primary + '10'
                    : colors.surface,
                },
              ]}
              onPress={() => {
                if (!isAvail) return;
                setSelectedLibraryId(lib.id);
                setSelectedLibraryName(lib.name);
                setSelectedAvailable(lib.availableCopies);
              }}
            >
              <View style={styles.libLeft}>
                {/* Selected indicator */}
                <View
                  style={[
                    styles.radioOuter,
                    {
                      borderColor: isSelected
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                >
                  {isSelected && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  )}
                </View>

                <View>
                  <Text
                    style={[styles.libName, { color: colors.text }]}
                  >
                    {lib.name}
                  </Text>
                  {lib.shelf ? (
                    <Text
                      style={[
                        styles.libShelf,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {lib.shelf}
                      {lib.location ? ` · ${lib.location}` : ''}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Availability badge */}
              <Badge
                label={
                  isAvail
                    ? `${lib.availableCopies} available`
                    : 'Not available'
                }
                variant={isAvail ? 'success' : 'error'}
              />
            </Pressable>
          );
        })}

        {/* ── Duration Picker ── */}
        {isSelectedAvailable && (
          <Card style={{ marginTop: 16 }}>
            <Text
              style={[styles.descLabel, { color: colors.textSecondary }]}
            >
              LOAN DURATION
            </Text>
            <View style={styles.durationRow}>
              {APP_CONFIG.LOAN_DURATIONS.map((d) => (
                <Pressable
                  key={d}
                  style={[
                    styles.durationChip,
                    {
                      backgroundColor:
                        duration === d
                          ? colors.primary
                          : colors.background,
                      borderColor:
                        duration === d ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setDuration(d)}
                >
                  <Text
                    style={{
                      color:      duration === d ? '#fff' : colors.textSecondary,
                      fontWeight: '700',
                      fontSize:   13,
                    }}
                  >
                    {d}d
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text
              style={[
                styles.returnDate,
                { color: colors.textSecondary },
              ]}
            >
              Return by: {returnDateStr}
            </Text>
          </Card>
        )}

        {/* ── Action Button ── */}
        {isSelectedAvailable ? (
          <Button
            label={`Request from ${selectedLibraryName}`}
            onPress={handleRequest}
            loading={loading}
            style={{ marginTop: 8, marginBottom: 32 }}
          />
        ) : (
          <Button
            label="Not Available in Any Library"
            onPress={() => {}}
            variant="outline"
            disabled
            style={{ marginTop: 8, marginBottom: 32 }}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    height:         200,
    alignItems:     'center',
    justifyContent: 'center',
  },
  content: {
    borderTopLeftRadius:  28,
    borderTopRightRadius: 28,
    marginTop:            -24,
    padding:              22,
    minHeight:            500,
  },
  title:  { fontSize: 22, fontWeight: '900', marginBottom: 6, letterSpacing: -0.3 },
  author: { fontSize: 15, marginBottom: 10 },
  tagRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  descLabel: {
    fontSize:      12,
    fontWeight:    '700',
    marginBottom:  8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  descText: { fontSize: 14, lineHeight: 22 },
  sectionLabel: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  sectionSub:   { fontSize: 13, marginBottom: 12 },
  libraryCard: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    padding:           14,
    borderRadius:      14,
    borderWidth:       1.5,
    marginBottom:      10,
  },
  libLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  radioOuter: {
    width:         20,
    height:        20,
    borderRadius:  10,
    borderWidth:   2,
    alignItems:    'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  libName:    { fontSize: 14, fontWeight: '700' },
  libShelf:   { fontSize: 12, marginTop: 2 },
  durationRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  durationChip: {
    paddingHorizontal: 20,
    paddingVertical:   10,
    borderRadius:      20,
    borderWidth:       1.5,
  },
  returnDate: { fontSize: 13, fontWeight: '500' },
});