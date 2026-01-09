# Edit Vocabulary Set - Documentation

## 📁 Cấu trúc thư mục

```
components/features/library/EditVocabularySet/
├── index.tsx                    # Component chính
├── useEditVocabulary.ts        # Custom hook quản lý state & logic
├── types.ts                     # Types, constants
├── LessonInfoForm.tsx          # Form chỉnh sửa thông tin bài học
├── WordsList.tsx               # Danh sách từ vựng
├── AddWordModal.tsx            # Modal thêm từ mới
├── EditWordModal.tsx           # Modal chỉnh sửa từ
└── DeleteConfirmModal.tsx      # Modal xác nhận xóa
```

## 🎯 Chức năng

### 1. Quản lý Vocabulary Set

- ✅ Chỉnh sửa title, icon, description, category
- ✅ Track unsaved changes
- ✅ Xóa vocabulary set (với confirmation)
- ✅ Redirect về `/parent/library` sau khi save/delete thành công

### 2. Quản lý Words

- ✅ Xem danh sách từ vựng
- ✅ Thêm từ mới (manual + AI generate)
- ✅ Chỉnh sửa từ hiện có
- ✅ Xóa từ (với confirmation)
- ✅ Upload image/audio cho từ

### 3. AI Features

- ✅ Generate từ tự động với AI (Vietnamese meaning, example, image, audio)
- ✅ TTS (Text-to-Speech) cho audio

## 🔧 Sử dụng

### Route

```
/parent/library/edit/[id]
```

### Từ VocabularyCard

```tsx
<Link href={`/parent/library/edit/${set.id}`}>
  <button>
    <Settings2 className="w-4 h-4" />
  </button>
</Link>
```

### Props

```tsx
interface EditVocabularySetProps {
  setId: string; // ID của vocabulary set
}
```

## 📋 Flow

1. **Load Vocabulary Set**

   - Fetch thông tin set từ API
   - Check nếu là system lesson → hiện error
   - Set state cho form

2. **Edit Lesson Info Tab**

   - User chỉnh sửa title/icon/description/category
   - Track changes → hiện warning "Có thay đổi chưa lưu"
   - Click "Lưu thay đổi" → call API → success → redirect

3. **Manage Words Tab**

   - Load danh sách words khi chuyển tab
   - Click "Thêm từ mới" → mở AddWordModal
   - Click Edit icon → mở EditWordModal
   - Click Delete icon → mở DeleteConfirmModal

4. **Add Word Modal**

   - Nhập English word
   - Click AI Generate → auto fill Vietnamese, example, image, audio
   - Hoặc nhập manual
   - Upload custom image/audio
   - Submit → add word → close modal

5. **Edit Word Modal**
   - Pre-fill data từ word hiện có
   - User chỉnh sửa
   - Upload new image/audio (optional)
   - Submit → update word → close modal

## 🎨 UI/UX Features

- ✅ **Tab Navigation**: Info vs Words
- ✅ **Loading States**: Spinner khi load/save
- ✅ **Error Messages**: Toast hiển thị lỗi
- ✅ **Success Messages**: Toast hiển thị thành công
- ✅ **Unsaved Changes Warning**: Confirm trước khi leave
- ✅ **Responsive Design**: Mobile-friendly
- ✅ **Icon & Category Pickers**: Dropdown với visual preview

## 🔗 API Integration

### Vocabulary Set APIs

- `getSetById(setId)` - Load set info
- `getSetWithWords(setId)` - Load set + words
- `updateSet(setId, data)` - Update set
- `deleteSet(setId)` - Delete set

### Word APIs

- `createWord(data)` - Add new word
- `updateWord(wordId, data)` - Update word
- `deleteWord(wordId)` - Delete word
- `generatePreview(word)` - AI generate word data
- `uploadFile(formData)` - Upload image/audio

## 🚀 Tối ưu

1. **Component Splitting**: Tách thành 8 files riêng biệt
2. **Custom Hook**: Logic tách ra `useEditVocabulary`
3. **Type Safety**: Full TypeScript với interfaces
4. **Lazy Loading**: Words chỉ load khi chuyển tab
5. **Error Handling**: Try-catch cho mọi API call
6. **User Feedback**: Toast cho mọi action

## 🔒 Validation

- Title là required
- English & Vietnamese là required khi add/edit word
- System lessons không thể edit
- Upload file size/type validation (handled by API)

## 🎯 Next Steps

Để extend thêm tính năng:

1. **Bulk Operations**: Select multiple words để xóa/export
2. **Search & Filter**: Tìm kiếm từ trong danh sách
3. **Drag & Drop**: Sắp xếp thứ tự từ
4. **Import/Export**: Import từ file CSV/JSON
5. **Preview Mode**: Xem trước bài học như học sinh
6. **Version History**: Lưu lại lịch sử chỉnh sửa

## 🐛 Known Issues

- Audio preview từ TTS có thể là blob URL (không lưu được)
- Image compression chưa có (có thể file size lớn)
- Không có undo/redo

## 📞 Support

Nếu có vấn đề, check:

1. Console logs cho error details
2. Network tab cho API response
3. State trong React DevTools
