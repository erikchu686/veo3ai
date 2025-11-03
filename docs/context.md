# 📘 UPZVideoAi App Spec — Electron + JS (Left Sidebar UI)

> Desktop app to automate: **Story → YouTube Script → Video Prompts → Thumbnails → Veo3 Video → Merge → History → Billing → API Keys**.
> Tech: **Electron + React/Vite + Node.js**, SQLite (history), Keytar (secrets), FFmpeg (merge), simple job-queue.

---

## 1) Navigation (Left Sidebar)

```
[Logo]  App Name
────────────────────────
• Tạo câu chuyện
• Kịch bản YouTube
• Tạo Prompt Video
• Tạo ảnh Thumbnail
• Tạo Video Veo3
• Ghép Video
• Lịch sử
• Nâng cấp
• Cài đặt API Key
• Hỗ trợ
• Đăng xuất
────────────────────────
User info
  - Account name
  - Tên gói
```

---

## 2) Screens & Requirements

### 2.1 Tạo câu chuyện

**Goal:** Input idea/links → generate story with length & style.

**Form fields**

* `Input type`: (Ý tưởng | Links bài viết, nhiều URL, ngăn bởi dấu xuống dòng)
* `Story length`: 500 | 1000 | 2000 | tuỳ chỉnh (số từ)
* `Narration style`: (Điện ảnh, Phóng sự, Hài hước, Chính luận, Noir, Anime, …)
* `Language`: vi | en
* `[Generate]` → calls AI Studio → returns **Story JSON** + **Markdown**.

**AI Prompt (system)**

```text
You are a narrative planner. Expand user idea/links into a coherent story.
Return JSON with: title, logline, outline (beats), scenes (id, summary, key visuals),
characters (name, role, appearance). Target length: {length} words. Style: {style}. Lang: {lang}.
```

**Output shape**

```json
{
  "title": "…",
  "logline": "…",
  "length_words": 1000,
  "style": "Điện ảnh",
  "characters":[{"name":"A","role":"protagonist","appearance":"…"}],
  "scenes":[{"id":1,"summary":"…","key_visuals":["…","…"]}]
}
```

---

### 2.2 Kịch bản YouTube

**Goal:** Fetch transcript from URL & re-create script.

**Form fields**

* `YouTube URL`
* `Transcript engine`: yt-dlp/transcript API
* `Yêu cầu (Optional)` – textarea **or** presets (checkboxes):

  * Lấy kịch bản đầy đủ từ video
  * Tóm tắt video thành **5 gạch đầu dòng chính**
  * Chuyển kịch bản sang phong cách hài hước
  * Phân tích các ý chính của video
* `[Lấy kịch bản]` → Transcript → AI rewrite.

**Output**

* `script_md` (Markdown)
* `bullets[]`, `sections[]`, `keywords[]`
* Option: “**Đưa sang Tạo Prompt Video**”.

**AI Prompt (system)**

```text
Given the YouTube transcript, produce: full script (markdown), 5 key bullets,
and an alternative creative outline inspired by the video (no copying).
```

---

### 2.3 Tạo Prompt Video

**Goal:** Tạo prompt video từ mô tả nhân vật, style preset, sound design và scene prompts.

**Inputs**

* **Mô tả nhân vật**: 
  * Button "Thêm nhân vật" → tạo input text box mới
  * Mỗi nhân vật: `Tên nhân vật`, `Mô tả ngoại hình`, `Tính cách`, `Vai trò`
  * Có thể thêm/xóa nhân vật động
* **Style Preset**: 
  * Text area để nhập mô tả style (VD: "Phim noir, ánh sáng tối, bầu không khí bí ẩn, màu sắc tương phản cao")
* **Sound Design Preset**: 
  * Text area để nhập mô tả âm thanh (VD: "Nhạc nền điện tử, tiếng động cơ, âm thanh môi trường thành phố")
* **Scene Prompts**: 
  * Text area lớn để nhập danh sách scene prompts
  * Mỗi dòng = 1 scene prompt
  * Format: Mỗi dòng mô tả một cảnh, cách nhau bởi dấu xuống dòng
  * Hệ thống validate format (check số dòng, độ dài)
* `[Tạo Prompt Video]`

**Output**

* **Prompt Text List**: Danh sách prompt mới được tạo bằng cách ghép:
  * Mô tả nhân vật + Style Preset + Sound Design + Scene prompt
* **Copy Button**: Copy toàn bộ prompt list
* **Preview**: Hiển thị trước một vài prompt mẫu

**Logic Ghép Prompt**

```text
Cho mỗi scene prompt:
1. Lấy mô tả nhân vật liên quan
2. Ghép với Style Preset
3. Thêm Sound Design Preset  
4. Kết hợp với scene prompt gốc
5. Tạo prompt hoàn chỉnh
```

**Output Format**

```text
Scene 1: [Character descriptions] + [Style preset] + [Sound design] + [Original scene prompt]
Scene 2: [Character descriptions] + [Style preset] + [Sound design] + [Original scene prompt]
...
```

---

### 2.4 Tạo ảnh Thumbnail

**Goal:** Generate or author thumbnail prompts.

**Options**

* `Nguồn`: (Tự động từ câu chuyện | Thủ công)
* If `Tự động`: select scene(s) or summary; suggest 3 variants.
* If `Thủ công`: textarea prompt.
* `Kích thước`: 16:9 | 1:1 | 9:16 | custom
* `Gợi ý phong cách`: Điện ảnh | Phim hoạt hình 3D | Low-poly | Noir | …
* `[Generate]` → returns 3–6 images (paths/urls) + prompts used.

**Output JSON**

```json
{"size":"16:9","style":"Điện ảnh","prompt":"…","images":["thumb1.png","thumb2.png"]}
```

---

### 2.5 Tạo Video Veo3

**Goal:** Render clips from prompts with Veo3.

**Inputs**

* `Nguồn Prompt`: (Chọn từ Story/Prompt Video | Thêm thủ công)
* `Model`: Veo3 – Fast | Pro
* `Tỷ lệ khung`: 16:9 | 9:16 | 1:1
* `Độ dài`: 8s | 10s | custom
* `Batch run`: checkbox
* `[Chạy tất cả]` (hiển thị tiến độ, queue, trạng thái)

**Result item**

```json
{"scene_id":1,"status":"done","file":"clips/scene-1.mp4","seed":123,"meta":{"model":"veo3","ratio":"16:9","length":"8s"}}
```

---

### 2.6 Ghép Video

**Goal:** Merge local files or a whole folder.

**Inputs**

* `Chọn thư mục` (scan mp4) hoặc `Chọn file` (multi)
* `Order`: drag/drop list
* `Âm thanh`: Voiceover (file) | BGM (file, volume %)
* `Subtitles (.srt)`: optional
* `[Ghép]` → FFmpeg concat + mux
* Output: `exports/final.mp4`

---

### 2.7 Lịch sử

**Goal:** Show history of actions.

**Data**

* `Projects` list with timestamps, counts (scenes, clips), size, duration
* Filters: by module (Story/YouTube/Prompts/Veo3/Merge)
* Actions: Open, Duplicate, Export (JSON/MD), Delete

---

### 2.8 Nâng cấp

**Goal:** Purchase/renew plans.

**Items**

* Free / Pro / Team (limits: scenes/day, renders/day, storage)
* Buttons: “Nâng cấp”, “Gia hạn”
* Billing info, invoices

---

### 2.9 Cài đặt API Key

**Goal:** Save provider keys.

**Fields**

* Google AI Studio API Key
* Veo3 API Key
* (Optional) Image Gen API Key
* Save to **Keychain** (Keytar). Test buttons: “Check connection”.

---

### 2.10 Hỗ trợ

**Content**

* Link group cộng đồng
* Docs, FAQ, contact email

---

### 2.11 Đăng xuất

* Clear session, keep secrets unless user chooses “Xoá API Keys”.

---

### 2.12 User info (Footer of sidebar)

* `Account name`
* `Tên gói` + ngày hết hạn

---

## 3) Data Models

```ts
// project.ts
export type Character = { 
  id: string;
  name: string; 
  appearance: string;
  personality: string;
  role: string;
};

export type VideoPromptConfig = {
  characters: Character[];
  stylePreset: string;
  soundDesignPreset: string;
  scenePrompts: string[];  // Mỗi dòng là một scene prompt
};

export type GeneratedPrompt = {
  scene_id: number;
  original_prompt: string;
  enhanced_prompt: string;  // Prompt đã được ghép với character + style + sound
  characters_used: string[];
};

export type Story = {
  id: string;
  title: string;
  logline?: string;
  style: string;
  length_words: number;
  characters: Character[];
  scenes: { id: number; summary: string; key_visuals?: string[] }[];
  md?: string; // full story markdown
};

export type Clip = { scene_id: number; file: string; status: 'queued'|'done'|'error'; meta?: any };

export type Project = {
  id: string;
  name: string;
  language: 'vi'|'en';
  story?: Story;
  prompts?: ScenePrompt[];
  clips?: Clip[];
  final?: { file?: string; script_md?: string; thumb?: string };
  created_at: number;
  updated_at: number;
};
```

---

## 4) IPC Contracts (Renderer ⇄ Main)

```ts
// AI
ipc.invoke('ai:story.generate', {input, links[], length, style, lang})
ipc.invoke('ai:youtube.transcript', {url})
ipc.invoke('ai:youtube.rewrite', {transcript, presets[]})
ipc.invoke('ai:prompts.generate', {config: VideoPromptConfig})
ipc.invoke('ai:prompts.validate', {scenePrompts: string[]})

// Video
ipc.invoke('video:veo3.render', {scene_id, prompt, ratio, length, model})
ipc.invoke('video:merge', {inputs[], voiceover?, bgm?, volume?, srt?})

// Storage
ipc.invoke('db:project.save', {project})
ipc.invoke('db:project.get', {id})
ipc.invoke('db:history.list', {filters})

// Secrets
ipc.invoke('secrets:set', {key, value})
ipc.invoke('secrets:get', {key})

// Queue / progress
ipc.on('queue:progress', (evt, {jobId, status, percent}))
```

---

## 5) Example Prompts

**Story Generation**

```text
TASK: Expand the user's idea/links into a {length}-word story in {lang}, style={style}.
Return JSON (title, logline, characters[], scenes[]) and a clean Markdown script.
```

**Scene Prompts (8s)**

```text
From the story, produce {N} scene prompts for {ratio}. Each prompt = single coherent 8s shot.
Include subject, action, setting, lighting, camera, mood. Provide negative_prompt to avoid clutter.
If 'sync characters' is on, keep names and traits consistent across all prompts.
```

**YouTube Script Rewrite**

```text
Using the transcript, produce:
1) Full markdown script,
2) 5 key bullets,
3) Creative outline (original angle) while keeping factual accuracy.
```

**Thumbnail**

```text
Create 3 thumbnail variations based on the story and the selected scene.
Return generation prompts, suggested typography words (3-5), and composition notes.
```

---

## 6) UI Layout (React)

```tsx
// App.tsx
<Layout>
  <Sidebar items={MENU}/>
  <Main>
    <Routes>
      <Route path="/story" element={<StoryPage/>}/>
      <Route path="/youtube" element={<YouTubePage/>}/>
      <Route path="/prompts" element={<PromptsPage/>}/>
      <Route path="/thumbnail" element={<ThumbnailPage/>}/>
      <Route path="/veo3" element={<Veo3Page/>}/>
      <Route path="/merge" element={<MergePage/>}/>
      <Route path="/history" element={<HistoryPage/>}/>
      <Route path="/billing" element={<BillingPage/>}/>
      <Route path="/apikeys" element={<ApiKeysPage/>}/>
      <Route path="/support" element={<SupportPage/>}/>
      <Route path="/logout" element={<Logout/>}/>
    </Routes>
  </Main>
  <UserCard name="Erik Chu" plan="Free Fast3"/>
</Layout>
```

**Sidebar schema**

```ts
export const MENU = [
  {label:'Tạo câu chuyện', icon:'book-open', to:'/story'},
  {label:'Kịch bản YouTube', icon:'youtube', to:'/youtube'},
  {label:'Tạo Prompt Video', icon:'wand', to:'/prompts'},
  {label:'Tạo ảnh Thumbnail', icon:'image', to:'/thumbnail'},
  {label:'Tạo Video Veo3', icon:'film', to:'/veo3'},
  {label:'Ghép Video', icon:'clapper', to:'/merge'},
  {label:'Lịch sử', icon:'history', to:'/history'},
  {label:'Nâng cấp', icon:'sparkles', to:'/billing'},
  {label:'Cài đặt API Key', icon:'key', to:'/apikeys'},
  {label:'Hỗ trợ', icon:'life-buoy', to:'/support'},
  {label:'Đăng xuất', icon:'log-out', to:'/logout'}
];
```

---

## 7) Settings & Presets

```json
{
  "story_lengths":[500,1000,2000],
  "styles":["Điện ảnh","Phim hoạt hình 3D","Noir","Pixar","Cyberpunk","Lịch sử"],
  "genres":["Hành động/Chiến đấu","Tình cảm/Lãng mạn","Kinh dị","Bí ẩn/Trinh thám","Drama","Giáo dục/Học tập"],
  "ratios":["16:9","9:16","1:1"],
  "prompt_modes":["Chi tiết (8s/clip)","Tổng hợp"]
}
```

---

## 8) Persistence

* **SQLite tables**

  * `projects(id TEXT PK, name TEXT, data JSON, created_at INT, updated_at INT)`
  * `clips(project_id TEXT, scene_id INT, file TEXT, status TEXT, meta JSON)`
  * `history(id TEXT PK, module TEXT, payload JSON, ts INT)`
* **Keytar secrets**

  * `GOOGLE_AI_STUDIO_API_KEY`
  * `VEO3_API_KEY`
  * `IMG_API_KEY` (optional)

---

## 9) FFmpeg Recipes

* **Concat**

```
ffmpeg -y -f concat -safe 0 -i concat.txt -c copy exports/final.mp4
```

* **VO + BGM**

```
ffmpeg -i final.mp4 -i vo.wav -i bgm.mp3 -filter_complex "[2:a]volume=0.2[a2];[1:a][a2]amix=2[a]" -map 0:v -map "[a]" -c:v copy -c:a aac final_mix.mp4
```

* **Subtitles**

```
ffmpeg -i final_mix.mp4 -vf "subtitles=subs.srt" -c:a copy final_subs.mp4
```

---

## 10) Build Targets

* **Electron Builder**

  * macOS: `dmg`, hardened runtime, notarize.
  * Windows: `nsis` installer.
* Scripts:

```json
{"dev":"concurrently \"vite\" \"ts-node src/main.ts\"","dist":"electron-builder"}
```

---

## 11) Acceptance Checklist

* [ ] Sidebar matches items & order above
* [ ] Each screen validates inputs & shows progress/toast
* [ ] AI calls return both JSON & Markdown where applicable
* [ ] Prompts list supports bulk select → “Import vào Veo3”
* [ ] Veo3 page supports batch rendering, retry, seed capture
* [ ] Merge page supports folder pick & manual ordering
* [ ] History page renders filters and deep-link to project
* [ ] API Keys saved to Keychain; Test connections
* [ ] User info shows Account name + Tên gói in sidebar footer

