import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Pressable,
  TextInput,
  useColorScheme,
} from 'react-native';
import { useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Badge, Card } from '@/components/ui';
import { AppError } from '@/services/api';
import { api } from '@/services/api';
import { API_CONFIG } from '@/constants/Config';
import Colors from '@/constants/Colors';
import { updateBook } from '@/services/bookService';


export default function LibrarianBookDetailScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const {
    id, type, title, author,
    shelf, description, libraryName,
    tag, availableCopies, totalCopies,
  } = useLocalSearchParams<{
    id:              string;
    type:            string;
    title:           string;
    author:          string;
    shelf:           string;
    description:     string;
    libraryName:     string;
    tag:             string;
    availableCopies: string;
    totalCopies:     string;
  }>();

  const available = parseInt(availableCopies ?? '0', 10);
  const total     = parseInt(totalCopies     ?? '0', 10);
  const issued    = total - available;

  // Edit state
  const [isEditing,    setIsEditing]    = useState(false);
  const [newTitle,     setNewTitle]     = useState(title     ?? '');
  const [newAuthor,    setNewAuthor]    = useState(author    ?? '');
  const [newShelf,     setNewShelf]     = useState(shelf     ?? '');
  const [newTag,       setNewTag]       = useState(tag       ?? '');
  const [newDesc,      setNewDesc]      = useState(description ?? '');
  const [newTotal,     setNewTotal]     = useState(String(total));
  const [saving,       setSaving]       = useState(false);

  // Copy adjustment — quick +/- buttons
  const [copyDelta, setCopyDelta] = useState(0);
  // +5, +3, +1, -1 কতটা change করবে

  async function handleSave() {
  const newTotalNum = parseInt(newTotal, 10);
  if (isNaN(newTotalNum) || newTotalNum < 1) {
    Alert.alert('Error', 'Total copies must be at least 1.');
    return;
  }

  setSaving(true);
  try {
    await updateBook(id, {
      title:        newTitle,
      author:       newAuthor,
      shelf:        newShelf,
      tag:          newTag,
      description:  newDesc,
      total_copies: newTotalNum,
    });
    Alert.alert(
      'Updated! ✓',
      'Book information updated successfully.',
      [{ text: 'OK', onPress: () => { setIsEditing(false); router.back(); } }]
    );
  } catch (err) {
    const msg = err instanceof AppError ? err.message : 'Update failed.';
    Alert.alert('Error', msg);
  } finally {
    setSaving(false);
  }
}

  // Quick copy adjustment
  async function handleCopyAdjust(delta: number) {
  const newTotalNum = total + delta;
  if (newTotalNum < 1) {
    Alert.alert('Error', 'Cannot reduce below 1 copy.');
    return;
  }

  Alert.alert(
    delta > 0 ? 'Add Copies' : 'Remove Copies',
    `${Math.abs(delta)} cop${Math.abs(delta) > 1 ? 'ies' : 'y'} will be ${delta > 0 ? 'added' : 'removed'}.\n\nNew total: ${newTotalNum}`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          setSaving(true);
          try {
            await updateBook(id, { total_copies: newTotalNum });
            Alert.alert('Done! ✓', `Total copies updated to ${newTotalNum}.`);
            router.back();
          } catch (err) {
            const msg = err instanceof AppError ? err.message : 'Update failed.';
            Alert.alert('Error', msg);
          } finally {
            setSaving(false);
          }
        },
      },
    ]
  );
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
          size={54}
          color="rgba(255,255,255,0.9)"
        />
      </LinearGradient>

      <View
        style={[styles.content, { backgroundColor: colors.background }]}
      >

        {isEditing ? (
          // ── EDIT MODE ──────────────────────────────────
          <>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              EDIT BOOK INFO
            </Text>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Title
            </Text>
            <TextInput
              style={[
                styles.textField,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Author
            </Text>
            <TextInput
              style={[
                styles.textField,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
              value={newAuthor}
              onChangeText={setNewAuthor}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Tag / Category
            </Text>
            <TextInput
              style={[
                styles.textField,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
              value={newTag}
              onChangeText={setNewTag}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Shelf Location
            </Text>
            <TextInput
              style={[
                styles.textField,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
              value={newShelf}
              onChangeText={setNewShelf}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Description
            </Text>
            <TextInput
              style={[
                styles.textField,
                styles.textArea,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
              value={newDesc}
              onChangeText={setNewDesc}
              multiline
              numberOfLines={3}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Total Copies
            </Text>
            <TextInput
              style={[
                styles.textField,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
              value={newTotal}
              onChangeText={setNewTotal}
              keyboardType="number-pad"
            />

            <View style={styles.editBtnRow}>
              <Button
                label="Cancel"
                onPress={() => setIsEditing(false)}
                variant="outline"
                fullWidth={false}
                style={{ flex: 1 }}
              />
              <Button
                label="Save Changes"
                onPress={handleSave}
                loading={saving}
                fullWidth={false}
                style={{ flex: 1 }}
              />
            </View>
          </>
        ) : (
          // ── VIEW MODE ──────────────────────────────────
          <>
            {/* Title & Author */}
            <View style={styles.titleRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {title}
                </Text>
                <Text style={[styles.author, { color: colors.textSecondary }]}>
                  By {author}
                </Text>
              </View>
              {/* Edit button */}
              <Pressable
                style={[
                  styles.editBtn,
                  {
                    backgroundColor: colors.primary + '18',
                    borderColor:     colors.primary + '40',
                  },
                ]}
                onPress={() => setIsEditing(true)}
              >
                <FontAwesome name="pencil" size={14} color={colors.primary} />
                <Text style={[styles.editBtnText, { color: colors.primary }]}>
                  Edit
                </Text>
              </Pressable>
            </View>

            {/* Tags */}
            <View style={styles.tagRow}>
              {tag ? <Badge label={tag} variant="info" /> : null}
              <Badge label={libraryName ?? ''} variant="default" />
            </View>

            {/* Copy stats */}
            <Text
              style={[
                styles.sectionLabel,
                { color: colors.textSecondary, marginTop: 16 },
              ]}
            >
              INVENTORY STATUS
            </Text>
            <View style={styles.statsRow}>
              {[
                { val: total,     label: 'Total',     color: colors.text        },
                { val: available, label: 'Available', color: colors.success     },
                { val: issued,    label: 'Issued',    color: colors.warning     },
              ].map((s, i) => (
                <View
                  key={i}
                  style={[
                    styles.statBox,
                    {
                      backgroundColor: colors.surface,
                      borderColor:     colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.statVal, { color: s.color }]}>
                    {s.val}
                  </Text>
                  <Text
                    style={[styles.statKey, { color: colors.textSecondary }]}
                  >
                    {s.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* Shelf location */}
            <Card style={{ marginBottom: 12 }}>
              <View style={styles.infoRow}>
                <FontAwesome
                  name="map-marker"
                  size={14}
                  color={colors.textSecondary}
                />
                <Text
                  style={[styles.infoKey, { color: colors.textSecondary }]}
                >
                  Shelf
                </Text>
                <Text style={[styles.infoVal, { color: colors.text }]}>
                  {shelf || 'Not set'}
                </Text>
              </View>
            </Card>

            {/* Description */}
            <Card style={{ marginBottom: 16 }}>
              <Text
                style={[styles.descLabel, { color: colors.textSecondary }]}
              >
                DESCRIPTION
              </Text>
              <Text style={[styles.descText, { color: colors.text }]}>
                {description || 'No description provided.'}
              </Text>
            </Card>

            {/* ── Quick Copy Adjustment ── */}
            <Text
              style={[styles.sectionLabel, { color: colors.textSecondary }]}
            >
              ADJUST COPIES
            </Text>
            <Text
              style={[styles.adjustSub, { color: colors.textSecondary }]}
            >
              Add or remove physical copies from inventory
            </Text>

            <View style={styles.adjustRow}>
              {/* Remove buttons */}
              {[-1, -2, -5].map((delta) => (
                <Pressable
                  key={delta}
                  style={[
                    styles.adjustBtn,
                    {
                      backgroundColor: colors.error + '12',
                      borderColor:     colors.error + '40',
                    },
                  ]}
                  onPress={() => handleCopyAdjust(delta)}
                  disabled={saving}
                >
                  <Text style={[styles.adjustBtnText, { color: colors.error }]}>
                    {delta}
                  </Text>
                </Pressable>
              ))}

              {/* Divider */}
              <View
                style={[
                  styles.adjustDivider,
                  { backgroundColor: colors.border },
                ]}
              />

              {/* Add buttons */}
              {[1, 2, 5].map((delta) => (
                <Pressable
                  key={delta}
                  style={[
                    styles.adjustBtn,
                    {
                      backgroundColor: colors.success + '12',
                      borderColor:     colors.success + '40',
                    },
                  ]}
                  onPress={() => handleCopyAdjust(delta)}
                  disabled={saving}
                >
                  <Text
                    style={[styles.adjustBtnText, { color: colors.success }]}
                  >
                    +{delta}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Warning for active loans */}
            {issued > 0 && (
              <View
                style={[
                  styles.warningBox,
                  {
                    backgroundColor: colors.warning + '12',
                    borderColor:     colors.warning + '40',
                  },
                ]}
              >
                <FontAwesome
                  name="info-circle"
                  size={14}
                  color={colors.warning}
                />
                <Text
                  style={[styles.warningText, { color: colors.warning }]}
                >
                  {issued} cop{issued > 1 ? 'ies' : 'y'} currently on loan. Cannot reduce total below {issued}.
                </Text>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    height:         180,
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
  titleRow: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            12,
    marginBottom:   12,
  },
  title:  { fontSize: 20, fontWeight: '900', marginBottom: 4, letterSpacing: -0.3 },
  author: { fontSize: 14 },
  editBtn: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius:   10,
    borderWidth:    1.5,
  },
  editBtnText: { fontSize: 13, fontWeight: '700' },
  tagRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 4 },
  sectionLabel: {
    fontSize:      11,
    fontWeight:    '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom:  10,
  },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: {
    flex:            1,
    borderRadius:    14,
    borderWidth:     1.5,
    paddingVertical: 14,
    alignItems:      'center',
  },
  statVal: { fontSize: 26, fontWeight: '900' },
  statKey: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginTop: 3 },
  infoRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  infoKey:   { fontSize: 13, flex: 1 },
  infoVal:   { fontSize: 13, fontWeight: '700' },
  descLabel: { fontSize: 11, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  descText:  { fontSize: 14, lineHeight: 22 },
  adjustSub: { fontSize: 13, marginBottom: 12 },
  adjustRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            8,
    marginBottom:   14,
    flexWrap:       'wrap',
  },
  adjustBtn: {
    paddingHorizontal: 14,
    paddingVertical:    10,
    borderRadius:      10,
    borderWidth:       1.5,
    minWidth:          48,
    alignItems:        'center',
  },
  adjustBtnText:  { fontSize: 14, fontWeight: '800' },
  adjustDivider:  { width: 1, height: 36 },
  warningBox: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            8,
    padding:        12,
    borderRadius:   10,
    borderWidth:    1.5,
    marginBottom:   16,
  },
  warningText: { fontSize: 12, flex: 1, lineHeight: 18 },
  // Edit mode styles
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  textField: {
    borderWidth:   1.5,
    borderRadius:  12,
    padding:       12,
    fontSize:      14,
    marginBottom:  14,
  },
  textArea: { height: 80, paddingTop: 12 },
  editBtnRow: { flexDirection: 'row', gap: 10, marginBottom: 32 },
});