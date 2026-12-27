'use strict';

// Each playlist is a doubly linked list; node links make next/previous constant time.
class ListNode {
  constructor(value) { this.value = value; this.prev = null; this.next = null; }
}
class DoublyLinkedList {
  constructor(values) {
    this.head = null; this.tail = null; this.current = null; this.length = 0;
    (values || []).forEach(value => this.append(value));
  }
  append(value) {
    const node = new ListNode(value);
    if (!this.tail) this.head = this.tail = node;
    else { node.prev = this.tail; this.tail.next = node; this.tail = node; }
    if (!this.current) this.current = node;
    this.length++;
    return node;
  }
  insertAt(value, index) {
    if (index <= 0 || !this.head) {
      const node = new ListNode(value);
      node.next = this.head;
      if (this.head) this.head.prev = node; else this.tail = node;
      this.head = node; this.length++;
      if (!this.current) this.current = node;
      return node;
    }
    if (index >= this.length) return this.append(value);
    let target = this.head;
    for (let i = 0; i < index; i++) target = target.next;
    const node = new ListNode(value);
    node.prev = target.prev; node.next = target;
    target.prev.next = node; target.prev = node;
    this.length++;
    return node;
  }
  find(value) {
    for (let node = this.head; node; node = node.next) if (node.value.id === value.id) return node;
    return null;
  }
  delete(id) {
    let node = this.head;
    while (node && node.value.id !== id) node = node.next;
    if (!node) return null;
    let index = 0;
    for (let cursor = this.head; cursor && cursor !== node; cursor = cursor.next) index++;
    const next = node.next || node.prev;
    if (node.prev) node.prev.next = node.next; else this.head = node.next;
    if (node.next) node.next.prev = node.prev; else this.tail = node.prev;
    if (this.current === node) this.current = next;
    this.length--;
    if (!this.length) this.head = this.tail = this.current = null;
    node.prev = node.next = null;
    return { value: node.value, index };
  }
  move(id, index) {
    const node = this.find({ id });
    if (!node || this.length < 2) return false;
    const value = node.value;
    const currentId = this.current && this.current.value.id;
    let oldIndex = 0;
    for (let cursor = this.head; cursor && cursor !== node; cursor = cursor.next) oldIndex++;
    this.delete(id);
    this.insertAt(value, Math.max(0, Math.min(index, this.length)));
    this.current = currentId ? this.find({ id: currentId }) : this.head;
    return oldIndex !== index;
  }
  setCurrent(id) { this.current = this.find({ id }); return this.current; }
  next() { if (this.current && this.current.next) this.current = this.current.next; return this.current; }
  previous() { if (this.current && this.current.prev) this.current = this.current.prev; return this.current; }
  toArray() {
    const values = [];
    for (let node = this.head; node; node = node.next) values.push(node.value);
    return values;
  }
}
class Stack {
  constructor(values) { this.items = values || []; }
  push(value) { this.items.push(value); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1] || null; }
  toArray() { return this.items.slice().reverse(); }
  get size() { return this.items.length; }
}
class Queue {
  constructor(values) { this.items = values || []; }
  enqueue(value) { this.items.push(value); }
  dequeue() { return this.items.shift() || null; }
  peek() { return this.items[0] || null; }
  toArray() { return this.items.slice(); }
  get size() { return this.items.length; }
}
// Separate chaining keeps every colliding title in its bucket.
class SongHashTable {
  constructor(size) { this.buckets = Array.from({ length: size || 17 }, () => []); }
  hash(key) {
    let hash = 0;
    for (const char of key.trim().toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) % this.buckets.length;
    return hash;
  }
  set(song) {
    const bucket = this.buckets[this.hash(song.title)];
    const existing = bucket.findIndex(item => item.title.trim().toLowerCase() === song.title.trim().toLowerCase());
    if (existing >= 0) bucket[existing] = song; else bucket.push(song);
  }
  get(title) { return this.buckets[this.hash(title)].find(song => song.title.trim().toLowerCase() === title.trim().toLowerCase()) || null; }
  findBucket(title) { return this.buckets[this.hash(title)]; }
}

// YouTube sources use official label uploads; audio sources should be licensed local files.
// Audio example: { sourceType: 'audio', source: './assets/audio/your-licensed-track.mp3' }
const library = [
  { id: 's01', title: 'Anisuthide Yaako Indu', movie: 'Mungaru Male', artist: 'Sonu Nigam', year: 2006, category: 'Retro Classics', sourceType: 'youtube', source: 'nlsLKA6hlVQ' },
  { id: 's02', title: 'Ondu Malebillu', movie: 'Chakravarthy', artist: 'Armaan Malik, Shreya Ghoshal', year: 2017, category: 'Romantic Hits', sourceType: 'youtube', source: 'Xv1NQFN9Kd8' },
  { id: 's03', title: 'Ninnindale', movie: 'Milana', artist: 'Sonu Nigam', year: 2007, category: 'Retro Classics', sourceType: 'youtube', source: '-xmRjO2G05c' },
  { id: 's04', title: 'Minchagi Neenu Baralu', movie: 'Gaalipata', artist: 'Sonu Nigam', year: 2008, category: 'Retro Classics', sourceType: 'youtube', source: 'zecRgZYi-kw' },
  { id: 's05', title: 'Jotheyali Jothe Jotheyali', movie: 'Geetha', artist: 'S. P. Balasubrahmanyam, S. Janaki', year: 1981, category: 'Retro Classics', sourceType: 'youtube', source: '5ABB10YBeSE' },
  { id: 's06', title: 'Bombe Helutaite', movie: 'Raajakumara', artist: 'Vijay Prakash', year: 2017, category: 'Latest Hits', sourceType: 'youtube', source: 'fpGvB7AT1vA' },
  { id: 's07', title: 'Belageddu', movie: 'Kirik Party', artist: 'Vijay Prakash', year: 2016, category: 'Latest Hits', sourceType: 'youtube', source: 'McjQCtnQyZY' },
  { id: 's08', title: 'Singara Siriye', movie: 'Kantara', artist: 'Vijay Prakash, Ananya Bhat, B. Ajaneesh Loknath', year: 2022, category: 'Latest Hits', sourceType: 'youtube', source: '3XShkcOze3s' },
  { id: 's09', title: 'Kavithe Kavithe', movie: 'Gaalipata', artist: 'Sonu Nigam', year: 2008, category: 'Romantic Hits', sourceType: 'youtube', source: 'nlv7XEpVzbM' },
  { id: 's10', title: 'Sariyaagi', movie: 'Mungaru Male 2', artist: 'Armaan Malik', year: 2016, category: 'Romantic Hits', sourceType: 'youtube', source: 'SUbH9CiS6mc' },
  { id: 's11', title: 'Neenade Naa', movie: 'Yuvarathnaa', artist: 'Armaan Malik, Shreya Ghoshal', year: 2021, category: 'Romantic Hits', sourceType: 'youtube', source: '3s5XyooFGpg' },
  { id: 's12', title: 'Marali Manasaagide', movie: 'Gentleman', artist: 'Sanjith Hegde', year: 2020, category: 'Latest Hits', sourceType: 'youtube', source: '01uRBlLAjFg' },
  { id: 's13', title: 'Usire Usire', movie: 'Huchcha', artist: 'Rajesh Krishnan', year: 2001, category: 'Retro Classics', sourceType: 'youtube', source: '3kyWhpoHEHY' },
  { id: 's14', title: 'Ninnane Ninnane', movie: 'Suntaragali', artist: 'Kunal Ganjawala, Chaitra H. G.', year: 2006, category: 'Romantic Hits', sourceType: 'youtube', source: 'VZ80fzajR1Q' },
  { id: 's15', title: 'Kaanadanthe Maayavadanu', movie: 'Annabond', artist: 'Puneeth Rajkumar', year: 2012, category: 'Retro Classics', sourceType: 'youtube', source: 'Aog_JSOkxRg' }
];
const featured = [
  { id: 'featured-retro', name: 'Retro Classics', category: 'Retro Classics', description: 'Timeless Kannada melodies, carefully sequenced.', art: 'gradient-1' },
  { id: 'featured-romance', name: 'Romantic Hits', category: 'Romantic Hits', description: 'Songs that make every moment cinematic.', art: 'gradient-2' },
  { id: 'featured-latest', name: 'Latest Hits', category: 'Latest Hits', description: 'Fresh favourites from the Kannada charts.', art: 'gradient-3' }
];
const STORAGE_KEY = 'smartTune.v1';
const songById = new Map(library.map(song => [song.id, song]));
const hashTable = new SongHashTable(17);
library.forEach(song => hashTable.set(song));
const state = {
  userPlaylists: [], favorites: [], history: [], queue: [], playCounts: {},
  currentSongId: null, currentPlaylistId: 'library', repeat: 'off', volume: 0.75,
  route: 'home', sortBy: 'title', sortDirection: 'asc', category: 'All categories',
  search: '', isPlaying: false, isQueuePlayback: false
};
const lists = new Map();
const undoStack = new Stack();
let recentStack = new Stack();
let upNextQueue = new Queue();
let youtube = null;
let youtubeReady = false;
let pendingYoutubeSongId = null;
let youtubeLoadTimer = null;
let toastTimer = null;
let progressTimer = null;

function assert(condition, message) { if (!condition) throw new Error('SmartTune DSA test failed: ' + message); }
function runDsaConsoleTests() {
  const list = new DoublyLinkedList([{ id: 'a' }, { id: 'b' }]);
  assert(list.head.value.id === 'a' && list.tail.value.id === 'b', 'list head and tail');
  list.next(); assert(list.current.value.id === 'b', 'list next');
  list.previous(); assert(list.current.value.id === 'a', 'list previous');
  list.insertAt({ id: 'x' }, 1); assert(list.toArray()[1].id === 'x', 'list insert');
  list.delete('x'); assert(list.length === 2, 'list delete');
  list.move('a', 1); assert(list.tail.value.id === 'a', 'list move');
  assert(list.current.value.id === 'a', 'moving a node preserves the current cursor');
  const singleton = new DoublyLinkedList([{ id: 'only' }]);
  singleton.delete('only'); assert(!singleton.head && !singleton.tail && !singleton.current, 'delete final node');
  const edges = new DoublyLinkedList([{ id: 'first' }, { id: 'middle' }, { id: 'last' }]);
  edges.delete('first'); edges.delete('last');
  assert(edges.head.value.id === 'middle' && edges.tail.value.id === 'middle', 'delete head and tail');
  const stack = new Stack(); stack.push(1); assert(stack.pop() === 1, 'stack LIFO');
  const queue = new Queue(); queue.enqueue(1); assert(queue.dequeue() === 1, 'queue FIFO');
  const table = new SongHashTable(1); table.set({ id: '1', title: 'A' }); table.set({ id: '2', title: 'B' });
  assert(table.get('b').id === '2', 'hash collision chaining');
  console.info('SmartTune DSA console tests passed: linked list, stack, queue, hash collision.');
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.userPlaylists = Array.isArray(saved.userPlaylists) ? saved.userPlaylists : [];
    state.favorites = Array.isArray(saved.favorites) ? saved.favorites.filter(id => songById.has(id)) : [];
    state.history = Array.isArray(saved.history) ? saved.history.filter(item => item && songById.has(item.id)).slice(0, 100) : [];
    state.queue = Array.isArray(saved.queue) ? saved.queue.filter(id => songById.has(id)) : [];
    state.playCounts = saved.playCounts && typeof saved.playCounts === 'object' ? saved.playCounts : {};
    undoStack.items = Array.isArray(saved.undo) ? saved.undo.filter(item =>
      item && songById.has(item.songId) && typeof item.playlistId === 'string'
    ).slice(-50) : [];
    state.currentSongId = songById.has(saved.currentSongId) ? saved.currentSongId : null;
    state.currentPlaylistId = saved.currentPlaylistId || 'library';
    state.repeat = ['off', 'one', 'all'].includes(saved.repeat) ? saved.repeat : 'off';
    state.volume = Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : 0.75;
    state.userPlaylists = state.userPlaylists.map(list => ({
      id: String(list.id), name: String(list.name || 'Untitled playlist'),
      songIds: Array.isArray(list.songIds) ? list.songIds.filter(id => songById.has(id)) : []
    }));
  } catch (error) {
    console.error('Could not read SmartTune local data; starting with empty user data.', error);
    showToast('Saved data could not be read. Started a clean local session.');
  }
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      userPlaylists: state.userPlaylists, favorites: state.favorites, history: state.history,
      queue: upNextQueue.toArray(), playCounts: state.playCounts, currentSongId: state.currentSongId,
      currentPlaylistId: state.currentPlaylistId, repeat: state.repeat, volume: state.volume,
      undo: undoStack.items.slice(-50)
    }));
  } catch (error) {
    console.error('Could not save SmartTune data to local storage.', error);
    showToast('Could not save data. Check browser storage availability.');
  }
}
function rebuildLists() {
  lists.clear();
  lists.set('library', new DoublyLinkedList(library));
  featured.forEach(item => lists.set(item.id, new DoublyLinkedList(library.filter(song => song.category === item.category))));
  state.userPlaylists.forEach(item => lists.set(item.id, new DoublyLinkedList(item.songIds.map(id => songById.get(id)).filter(Boolean))));
  lists.set('favorites', new DoublyLinkedList(state.favorites.map(id => songById.get(id)).filter(Boolean)));
  lists.set('recent', new DoublyLinkedList(state.history.map(item => songById.get(item.id)).filter(Boolean)));
  recentStack = new Stack(state.history.slice().reverse());
  undoStack.items = undoStack.items.filter(item => state.userPlaylists.some(list => list.id === item.playlistId))
    .map(item => ({
      playlistId: item.playlistId,
      playlistName: state.userPlaylists.find(list => list.id === item.playlistId).name,
      song: getSong(item.songId),
      index: item.index
    }));
  upNextQueue = new Queue(state.queue.slice());
  if (!lists.has(state.currentPlaylistId)) state.currentPlaylistId = 'library';
  const currentList = lists.get(state.currentPlaylistId);
  if (state.currentSongId && currentList && !currentList.setCurrent(state.currentSongId)) {
    const fallback = lists.get('library');
    if (fallback) fallback.setCurrent(state.currentSongId);
    state.currentPlaylistId = 'library';
  }
}
function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function getSong(id) { return songById.get(id) || null; }
function getSongsForRoute() {
  if (state.route === 'favorites') return state.favorites.map(getSong).filter(Boolean);
  if (state.route === 'recent') return recentStack.toArray().map(item => getSong(item.id)).filter(Boolean);
  if (state.route === 'queue') return upNextQueue.toArray().map(getSong).filter(Boolean);
  const selected = state.route.match(/^playlist:(.+)$/);
  if (selected) return (lists.get(selected[1]) || new DoublyLinkedList()).toArray();
  return library.filter(song => state.category === 'All categories' || song.category === state.category);
}
function partialSearch(query, source) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return source.slice();
  const matches = [];
  for (const song of source) {
    if ([song.title, song.movie, song.artist, song.category].some(value => value.toLowerCase().includes(normalized))) matches.push(song);
  }
  return matches;
}
function bubbleSort(items, key, direction) {
  const copy = items.slice();
  for (let end = copy.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      let a = copy[i][key], b = copy[i + 1][key];
      if (typeof a === 'string') { a = a.toLowerCase(); b = b.toLowerCase(); }
      if ((direction === 'asc' && a > b) || (direction === 'desc' && a < b)) {
        [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]]; swapped = true;
      }
    }
    if (!swapped) break;
  }
  return copy;
}
function binarySearchExactTitle(title) {
  const sorted = bubbleSort(library, 'title', 'asc');
  const target = title.trim().toLowerCase();
  let low = 0, high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const current = sorted[mid].title.toLowerCase();
    if (current === target) return sorted[mid];
    if (current < target) low = mid + 1; else high = mid - 1;
  }
  return null;
}
function artClass(song) { return 'cover-' + (parseInt(song.id.slice(1), 10) % 6); }
function cover(song, small) {
  return `<div class="cover ${small ? '' : ''} ${artClass(song)}"><span>♫</span></div>`;
}
function songRow(song, index, contextId) {
  const favorite = state.favorites.includes(song.id);
  const queueOnly = state.route === 'queue';
  const removeAction = contextId && !contextId.startsWith('featured-') && contextId !== 'library' && contextId !== 'favorites' && contextId !== 'recent';
  return `<div class="song-row">
    <span class="row-index">${String(index + 1).padStart(2, '0')}</span>
    <div class="song-name" data-id="${song.id}" data-context="${escapeHtml(contextId || state.currentPlaylistId)}">${cover(song)}<span><strong>${escapeHtml(song.title)}</strong><small>${escapeHtml(song.artist)}</small></span></div>
    <span class="song-detail">${escapeHtml(song.movie)}</span><span class="song-detail">${escapeHtml(song.category)}</span>
    <span class="song-detail">${song.year} · ${song.sourceType}</span>
    <div class="row-actions">
      <button class="icon-button ${favorite ? 'heart-active' : ''}" data-action="favorite" data-id="${song.id}" aria-label="Toggle favourite">♡</button>
      <button class="icon-button" data-action="queue-add" data-id="${song.id}" aria-label="Add to Up Next">＋</button>
      ${contextId === 'library' ? `<button class="icon-button" data-action="add-song" data-id="${song.id}" data-context="library" aria-label="Add to playlist">▧</button>` : ''}
      ${queueOnly ? `<button class="icon-button" data-action="queue-remove" data-index="${index}" aria-label="Remove from queue">×</button>` : ''}
      ${removeAction ? `<button class="icon-button" data-action="remove-song" data-id="${song.id}" data-context="${escapeHtml(contextId)}" aria-label="Remove song">−</button>` : ''}
    </div>
  </div>`;
}
function listMarkup(songs, contextId) {
  if (!songs.length) return `<div class="empty-state"><div class="empty-symbol">♫</div><h3>Nothing here just yet</h3><p>Add songs from the library, play a track, or create a playlist to get started. Your personal collections begin empty and are saved on this device.</p></div>`;
  return `<div class="song-table-head"><span>#</span><span>Track</span><span>Movie</span><span>Category</span><span>Details</span><span></span></div><div class="song-list">${songs.map((song, i) => songRow(song, i, contextId)).join('')}</div>`;
}
function featuredCard(item, index) {
  const count = library.filter(song => song.category === item.category).length;
  return `<article class="mix-card" data-action="open-featured" data-id="${item.id}">
    <div class="mix-art ${item.art}"><span>♫</span><button class="mini-play" data-action="play-list" data-id="${item.id}" aria-label="Play ${escapeHtml(item.name)}">▶</button></div>
    <h3>${escapeHtml(item.name)}</h3><p>${count} tracks · Featured playlist ${index + 1}</p></article>`;
}
function songTile(song) {
  return `<article class="song-tile" data-action="play-song" data-id="${song.id}" data-context="library">${cover(song)}<div><strong>${escapeHtml(song.title)}</strong><small>${escapeHtml(song.artist)}</small></div></article>`;
}
function renderHome() {
  const recent = recentStack.toArray().slice(0, 4).map(item => getSong(item.id)).filter(Boolean);
  const popular = bubbleSort(library, 'title', 'asc').sort((a, b) => (state.playCounts[b.id] || 0) - (state.playCounts[a.id] || 0)).slice(0, 4);
  return `<div class="hero"><div class="hero-copy"><span class="hero-kicker">SMARTTUNE · DSA PLAYLIST MANAGER</span><h2>Music, connected<br>by structure.</h2><p>A hands-on playlist manager powered by a doubly linked list. Explore Kannada favourites and see every data structure in action.</p><button class="primary-button" data-route="library">Explore the library&nbsp; →</button></div><div class="hero-art">♫</div></div>
    <div class="section-heading"><div><h2>Made for your mood</h2><p>Three featured playlists, ready to explore</p></div><button class="text-button" data-route="library">Browse library →</button></div>
    <div class="grid playlist-grid">${featured.map(featuredCard).join('')}</div>
    <div class="section-heading"><div><h2>Recently played</h2><p>Pick up where you left off</p></div><button class="text-button" data-route="recent">View history →</button></div>
    <div class="recent-grid">${recent.length ? recent.map(songTile).join('') : `<div class="empty-state" style="grid-column:1/-1;padding:20px"><h3>Your listening starts here</h3><p>Play any library song and it will appear here.</p></div>`}</div>
    <div class="section-heading" style="margin-top:30px"><div><h2>Most played</h2><p>Your top tracks on this device</p></div></div>
    <div class="recent-grid">${popular.map(songTile).join('')}</div>`;
}
function renderLibrary() {
  let songs = partialSearch(state.search, library);
  if (state.category !== 'All categories') songs = songs.filter(song => song.category === state.category);
  songs = bubbleSort(songs, state.sortBy, state.sortDirection);
  const exact = state.search ? binarySearchExactTitle(state.search) : null;
  const hashMatch = state.search ? hashTable.get(state.search) : null;
  const featuredSelection = featured.find(item => item.category === state.category);
  return `<div class="section-heading"><div><h2>Music library</h2><p>${library.length} Kannada songs · metadata should be verified before your demo</p></div><button class="primary-button" data-action="play-list" data-id="${featuredSelection ? featuredSelection.id : 'library'}">▶&nbsp; Play all</button></div>
    <div class="notice">Verify movie, artist and year before your demo. YouTube playback needs an internet connection; if an upload blocks embedded playback, use the link under the video. Audio files must be yours or otherwise licensed.</div>
    <div class="toolbar"><input id="library-search" type="search" placeholder="Search title, artist or movie..." value="${escapeHtml(state.search)}"><select id="category-filter" aria-label="Filter by category"><option>All categories</option>${['Retro Classics','Romantic Hits','Latest Hits'].map(cat => `<option ${state.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}</select><select id="sort-select" aria-label="Sort library"><option value="title" ${state.sortBy === 'title' ? 'selected' : ''}>Sort: title</option><option value="year" ${state.sortBy === 'year' ? 'selected' : ''}>Sort: year</option></select><button class="outline-button" data-action="sort-direction">${state.sortDirection === 'asc' ? '↑ A–Z' : '↓ Z–A'}</button>${exact && hashMatch ? `<span class="pill">Hash lookup + binary search found exact title</span>` : ''}</div>
    ${listMarkup(songs, 'library')}`;
}
function renderPlaylists() {
  return `<div class="section-heading"><div><h2>Your playlists</h2><p>Your own collections are private to this browser and start empty.</p></div><button class="primary-button" data-action="create-playlist">＋&nbsp; New playlist</button></div>
    ${state.userPlaylists.length ? `<div class="grid playlist-grid">${state.userPlaylists.map((item, index) => `<article class="mix-card" data-action="open-user-playlist" data-id="${escapeHtml(item.id)}"><div class="mix-art gradient-${index % 3 + 1}"><span>♫</span><button class="mini-play" data-action="play-list" data-id="${escapeHtml(item.id)}" aria-label="Play playlist">▶</button></div><h3>${escapeHtml(item.name)}</h3><p>${item.songIds.length} tracks · Your playlist</p></article>`).join('')}</div>` : `<div class="empty-state"><div class="empty-symbol">▧</div><h3>Your playlists, your way</h3><p>Create a playlist and use the library’s ＋ button to add tracks. Reorder tracks from the playlist view.</p><button class="primary-button" data-action="create-playlist" style="margin-top:16px">Create your first playlist</button></div>`}`;
}
function renderCollection() {
  const selected = state.route.match(/^playlist:(.+)$/);
  let id = state.route === 'favorites' ? 'favorites' : state.route === 'recent' ? 'recent' : state.route === 'queue' ? 'queue' : selected && selected[1];
  if (state.route === 'queue') {
    return `<div class="section-heading"><div><h2>Up Next</h2><p>Queue songs play before the current playlist continues · FIFO queue</p></div><button class="text-button" data-action="queue-clear">Clear queue</button></div>${listMarkup(getSongsForRoute(), 'queue')}`;
  }
  if (state.route === 'recent') return `<div class="section-heading"><div><h2>Recently played</h2><p>Newest first · backed by a stack</p></div><button class="text-button" data-action="clear-history">Clear history</button></div>${listMarkup(getSongsForRoute(), id)}`;
  if (state.route === 'favorites') return `<div class="section-heading"><div><h2>Favourites</h2><p>Your saved songs · ${state.favorites.length} tracks</p></div>${state.favorites.length ? `<button class="primary-button" data-action="play-list" data-id="favorites">▶&nbsp; Play favourites</button>` : ''}</div>${listMarkup(getSongsForRoute(), id)}`;
  const playlist = state.userPlaylists.find(item => item.id === id);
  if (!playlist) { state.route = 'playlists'; return renderPlaylists(); }
  return `<div class="playlist-hero"><div class="mix-art gradient-2"><span>♫</span></div><div><h2>${escapeHtml(playlist.name)}</h2><p>${playlist.songIds.length} tracks · User playlist</p><button class="primary-button" data-action="play-list" data-id="${escapeHtml(id)}">▶&nbsp; Play playlist</button> <button class="outline-button" data-action="rename-playlist" data-id="${escapeHtml(id)}">Rename</button> <button class="outline-button" data-action="delete-playlist" data-id="${escapeHtml(id)}">Delete</button></div></div>
  <div class="section-heading"><div><h2>Tracks</h2><p>Drag-free reordering via move up/down controls</p></div><button class="text-button" data-route="library">Add songs from library →</button></div>${listMarkup(getSongsForRoute(), id)}
  <div id="reorder-controls" class="toolbar">${getSongsForRoute().map((song, i) => `<button class="outline-button" data-action="move-song" data-id="${song.id}" data-context="${id}" data-index="${Math.max(0, i - 1)}" ${i === 0 ? 'disabled' : ''}>↑ ${escapeHtml(song.title)}</button><button class="outline-button" data-action="move-song" data-id="${song.id}" data-context="${id}" data-index="${Math.min(getSongsForRoute().length - 1, i + 1)}" ${i === getSongsForRoute().length - 1 ? 'disabled' : ''}>↓</button>`).join('')}</div>`;
}
function renderStats() {
  const total = Object.values(state.playCounts).reduce((sum, count) => sum + count, 0);
  const top = bubbleSort(library, 'title', 'asc').sort((a, b) => (state.playCounts[b.id] || 0) - (state.playCounts[a.id] || 0)).slice(0, 5);
  return `<div class="section-heading"><div><h2>Your listening stats</h2><p>Calculated locally from your play history</p></div></div><div class="stat-grid"><div class="stat-card"><span>Library tracks</span><strong>${library.length}</strong></div><div class="stat-card"><span>Total plays</span><strong>${total}</strong></div><div class="stat-card"><span>Favourites</span><strong>${state.favorites.length}</strong></div><div class="stat-card"><span>Your playlists</span><strong>${state.userPlaylists.length}</strong></div></div><div class="section-heading"><div><h2>Most played</h2><p>Play counts include this browser only</p></div></div>${listMarkup(top.filter(song => state.playCounts[song.id]), 'library')}`;
}
function currentList() { return lists.get(state.currentPlaylistId) || lists.get('library'); }
function renderVisualizer() {
  const list = currentList();
  const nodes = list ? list.toArray() : [];
  const nodeHtml = nodes.map((song, i) => `<div class="node-wrap">${i ? '<span class="pointer">⇄</span>' : ''}<div class="node ${list.current && list.current.value.id === song.id ? 'current' : ''}"><span class="node-label">${i === 0 ? 'HEAD ' : ''}${i === nodes.length - 1 ? 'TAIL' : ''}${list.current && list.current.value.id === song.id ? ' CURRENT' : ''}</span><b>${escapeHtml(song.title)}</b><small>prev ← → next</small></div></div>`).join('');
  const stackItems = recentStack.toArray().slice(0, 6).map(item => getSong(item.id)).filter(Boolean).map(song => song.title).join(' ← ') || 'empty';
  const undoItems = undoStack.toArray().slice(0, 5).map(item => `${item.song.title} (${item.playlistName})`).join(' ← ') || 'empty';
  const queueItems = upNextQueue.toArray().map(getSong).filter(Boolean).map(song => song.title).join(' → ') || 'empty';
  const buckets = hashTable.buckets.map((bucket, index) => `<div class="bucket"><b>${index}</b><span>${bucket.map(song => escapeHtml(song.title)).join(' → ') || '·'}</span></div>`).filter((_, index) => hashTable.buckets[index].length).join('');
  const context = state.currentPlaylistId;
  return `<div class="section-heading"><div><h2>DSA visualizer</h2><p>Live structures used by playback, search and playlist actions</p></div><span class="pill">Main DSA: Doubly Linked List</span></div>
    <div class="visualizer-panel"><h3>Current playlist — ${escapeHtml(playlistName(context))}</h3><p>Each node stores a song reference. Arrows are actual <code>prev</code>/<code>next</code> links.</p><div class="edge-labels"><span>HEAD · O(1)</span><span>CURRENT</span><span>TAIL · O(1)</span></div><div class="node-track">${nodeHtml || '<span class="song-detail">Empty list — add a song to create a node.</span>'}</div><div class="edge-labels"><span>${list && list.head ? 'head.prev = null' : 'head = null'}</span><span>${list && list.current ? `current: ${escapeHtml(list.current.value.title)}` : 'current = null'}</span><span>${list && list.tail ? 'tail.next = null' : 'tail = null'}</span></div></div>
    <div class="structures-grid"><div class="visualizer-panel"><h3>Recently played stack · LIFO</h3><p>Push on each play; newest entry is the top. <span class="complexity">push/pop O(1)</span></p><div class="structure-box"><code>TOP → ${escapeHtml(stackItems)}</code></div></div>
    <div class="visualizer-panel"><h3>Undo delete stack · LIFO</h3><p>Delete stores song and original position. Undo restores it. <span class="complexity">push/pop O(1)</span></p><div class="structure-box"><code>TOP → ${escapeHtml(undoItems)}</code></div></div>
    <div class="visualizer-panel"><h3>Up Next queue · FIFO</h3><p>Queue plays before the linked-list cursor advances. <span class="complexity">enqueue O(1), dequeue O(n)</span></p><div class="structure-box"><code>FRONT → ${escapeHtml(queueItems)} → REAR</code></div></div>
    <div class="visualizer-panel"><h3>Title hash table · separate chaining</h3><p>Song lookup by exact title; collisions share a bucket. <span class="complexity">average O(1), worst O(n)</span></p><div class="structure-box bucket-list">${buckets}</div></div></div>
    <div class="visualizer-panel"><h3>Operations in this app</h3><p><span class="complexity">append O(1)</span> · <span class="complexity">insert-at/move/find/delete O(n)</span> · <span class="complexity">next/previous O(1)</span> · <span class="complexity">bubble sort O(n²)</span> · <span class="complexity">linear partial search O(n·m)</span> · <span class="complexity">sort + binary exact title O(n² + log n)</span> · <span class="complexity">Fisher–Yates O(n)</span></p><button class="outline-button" data-action="shuffle">Shuffle current playlist</button></div>`;
}
function playlistName(id) {
  const item = featured.find(entry => entry.id === id) || state.userPlaylists.find(entry => entry.id === id);
  return item ? item.name : ({ library: 'Music library', favorites: 'Favourites', recent: 'Recently played' }[id] || 'Current playlist');
}
function renderPage() {
  const titles = { home: 'Good evening', library: 'Music library', playlists: 'Your playlists', favorites: 'Favourites', recent: 'Recently played', queue: 'Up Next', stats: 'Statistics', visualizer: 'DSA visualizer' };
  const selectedPlaylist = state.route.match(/^playlist:(.+)$/);
  document.getElementById('page-title').textContent = selectedPlaylist ? playlistName(selectedPlaylist[1]) : (titles[state.route] || 'SmartTune');
  document.querySelectorAll('[data-route]').forEach(button => button.classList.toggle('active', button.dataset.route === state.route || (selectedPlaylist && button.dataset.route === 'playlists')));
  const content = document.getElementById('page-content');
  if (state.route === 'home') content.innerHTML = renderHome();
  else if (state.route === 'library') content.innerHTML = renderLibrary();
  else if (state.route === 'playlists') content.innerHTML = renderPlaylists();
  else if (['favorites','recent','queue'].includes(state.route) || selectedPlaylist) content.innerHTML = renderCollection();
  else if (state.route === 'stats') content.innerHTML = renderStats();
  else if (state.route === 'visualizer') content.innerHTML = renderVisualizer();
  document.getElementById('queue-count').textContent = upNextQueue.size;
}
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast); }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function setMessage(message, isError) {
  const element = document.getElementById('playback-message');
  element.textContent = message;
  element.style.color = isError ? '#ff8aa8' : '';
}
function setVideoLabel(value) { document.getElementById('video-label').textContent = value; }
function setYoutubeFallback(song) {
  const link = document.getElementById('youtube-fallback');
  link.hidden = !song;
  if (song) link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(song.source)}`;
}
function updatePlayerUI() {
  const song = getSong(state.currentSongId);
  document.getElementById('now-title').textContent = song ? song.title : 'Choose a song';
  document.getElementById('now-artist').textContent = song ? `${song.artist} · ${song.year}` : 'Your playlist is waiting';
  const art = document.getElementById('player-art');
  art.innerHTML = song ? '<span>♫</span>' : '<span>♫</span>';
  art.className = `cover cover-small ${song ? artClass(song) : 'cover-empty'}`;
  const favorite = song && state.favorites.includes(song.id);
  const favoriteButton = document.getElementById('player-favorite');
  favoriteButton.classList.toggle('is-favorite', Boolean(favorite));
  favoriteButton.textContent = favorite ? '♥' : '♡';
  document.getElementById('play-toggle').textContent = state.isPlaying ? 'Ⅱ' : '▶';
  const repeat = document.getElementById('repeat-button');
  repeat.classList.toggle('repeat-one', state.repeat === 'one');
  repeat.setAttribute('aria-label', `Repeat ${state.repeat}`);
  document.getElementById('repeat-button').style.color = state.repeat === 'off' ? '' : '#58cfff';
  document.getElementById('volume').value = state.volume;
}
function stopCurrentSources() {
  const audio = document.getElementById('audio-player');
  audio.pause();
  if (youtube && youtubeReady) {
    try { youtube.pauseVideo(); } catch (_) { /* player may still be initializing */ }
  }
  state.isPlaying = false;
}
function playSong(song, contextId, queued) {
  if (!song) { showToast('That song is not in the library.'); return; }
  stopCurrentSources();
  pendingYoutubeSongId = null;
  setYoutubeFallback(null);
  state.currentSongId = song.id;
  setYoutubeFallback(song.sourceType === 'youtube' ? song : null);
  state.isQueuePlayback = Boolean(queued);
  if (!queued) {
    state.currentPlaylistId = contextId || 'library';
    const list = lists.get(state.currentPlaylistId);
    if (list && !list.setCurrent(song.id)) {
      state.currentPlaylistId = 'library';
      lists.get('library').setCurrent(song.id);
    }
  }
  state.playCounts[song.id] = (state.playCounts[song.id] || 0) + 1;
  const entry = { id: song.id, playedAt: Date.now() };
  recentStack.push(entry);
  state.history = recentStack.toArray().slice(0, 100);
  recentStack = new Stack(state.history.slice().reverse());
  setMessage(`Loading “${song.title}”…`, false);
  updatePlayerUI();
  renderPage();
  persist();
  if (song.sourceType === 'audio') {
    const audio = document.getElementById('audio-player');
    const source = song.source.trim();
    if (!source || source.includes('ADD_') || /^(https?:)?\/\//i.test(source)) {
      setMessage('Audio source must be a permitted local file path, e.g. ./assets/audio/song.mp3.', true);
      state.isPlaying = false; updatePlayerUI(); return;
    }
    audio.src = source;
    audio.volume = state.volume;
    audio.play().then(() => { state.isPlaying = true; setMessage('Playing local audio.', false); updatePlayerUI(); })
      .catch(error => { state.isPlaying = false; setMessage(`Could not play audio file: ${error.message}`, true); updatePlayerUI(); });
    setVideoLabel('Audio track — video paused');
  } else {
    const id = song.source.trim();
    if (!id || id.includes('ADD_') || id.length !== 11) {
      setMessage('YouTube ID not set. Add an official label upload ID to this song in script.js.', true);
      setVideoLabel('Fill the official video ID');
      updatePlayerUI();
      return;
    }
    if (!youtubeReady || !youtube) {
      pendingYoutubeSongId = song.id;
      setMessage('YouTube player is loading. This song will start when it is ready.', false);
      setVideoLabel('YouTube API not ready');
      clearTimeout(youtubeLoadTimer);
      youtubeLoadTimer = setTimeout(() => {
        if (youtubeReady || pendingYoutubeSongId !== song.id) return;
        pendingYoutubeSongId = null;
        setMessage('YouTube did not connect. Check your internet, or use “Open this song on YouTube” below.', true);
        setVideoLabel('Player unavailable — use YouTube link');
        updatePlayerUI();
      }, 12000);
      return;
    }
    try {
      youtube.loadVideoById(id);
      youtube.setVolume(Math.round(state.volume * 100));
      youtube.playVideo();
      state.isPlaying = true;
      setMessage('Loading official YouTube upload…', false);
      setVideoLabel('Loading official label upload');
      updatePlayerUI();
    } catch (error) {
      state.isPlaying = false; setMessage(`Could not load YouTube video: ${error.message}`, true); updatePlayerUI();
    }
  }
  startProgressTimer();
}
function advanceNext() {
  if (state.repeat === 'one' && state.currentSongId) {
    const song = getSong(state.currentSongId);
    if (song && song.sourceType === 'audio') { const audio = document.getElementById('audio-player'); audio.currentTime = 0; audio.play(); }
    else if (youtube && youtubeReady) youtube.seekTo(0, true);
    state.isPlaying = true; updatePlayerUI(); return;
  }
  const queuedId = upNextQueue.dequeue();
  if (queuedId) {
    state.queue = upNextQueue.toArray();
    persist(); renderPage(); playSong(getSong(queuedId), state.currentPlaylistId, true); return;
  }
  const list = currentList();
  let node = list && list.current ? (list.current.next ? list.next() : null) : (list && list.head);
  if (node && list && !list.current) list.current = node;
  if (!node && state.repeat === 'all' && list && list.head) { list.current = list.head; node = list.current; }
  if (!node) { state.isPlaying = false; updatePlayerUI(); setMessage('End of playlist.', false); return; }
  playSong(node.value, state.currentPlaylistId, false);
}
function advancePrevious() {
  const song = getSong(state.currentSongId);
  if (song && song.sourceType === 'audio' && document.getElementById('audio-player').currentTime > 3) {
    document.getElementById('audio-player').currentTime = 0; return;
  }
  if (song && song.sourceType === 'youtube' && youtube && youtubeReady && youtube.getCurrentTime() > 3) { youtube.seekTo(0, true); return; }
  const list = currentList();
  let node = list && list.current ? (list.current.prev ? list.previous() : null) : (list && list.tail);
  if (node && list && !list.current) list.current = node;
  if (!node && state.repeat === 'all' && list && list.tail) { list.current = list.tail; node = list.current; }
  if (!node) { setMessage('Already at the beginning of this playlist.', false); return; }
  playSong(node.value, state.currentPlaylistId, false);
}
function togglePlay() {
  const song = getSong(state.currentSongId);
  if (!song) { showToast('Choose a song from the library first.'); return; }
  if (state.isPlaying) {
    if (song.sourceType === 'audio') document.getElementById('audio-player').pause();
    else if (youtube && youtubeReady) youtube.pauseVideo();
    state.isPlaying = false;
  } else if (song.sourceType === 'audio') {
    document.getElementById('audio-player').play().then(() => { state.isPlaying = true; updatePlayerUI(); })
      .catch(error => setMessage(`Could not resume audio: ${error.message}`, true));
  } else if (song.source.includes('ADD_') || !youtubeReady) {
    setMessage(song.source.includes('ADD_') ? 'YouTube ID not set. Add an official label upload ID in script.js.' : 'YouTube player is still loading.', true);
  } else {
    youtube.playVideo(); state.isPlaying = true;
  }
  updatePlayerUI();
}
function fisherYates(items) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
function shuffleCurrent() {
  const list = currentList();
  if (!list || list.length < 2) { showToast('Add at least two songs to shuffle.'); return; }
  const currentId = state.currentSongId;
  const rebuilt = new DoublyLinkedList(fisherYates(list.toArray()));
  const shuffleId = `shuffle:${state.currentPlaylistId}:${Date.now()}`;
  lists.set(shuffleId, rebuilt);
  state.currentPlaylistId = shuffleId;
  if (currentId) rebuilt.setCurrent(currentId);
  renderPage(); persist(); showToast('Fisher–Yates shuffle rebuilt the play order.');
}
function saveListOrder(id, list) {
  const playlist = state.userPlaylists.find(item => item.id === id);
  if (playlist) playlist.songIds = list.toArray().map(song => song.id);
  if (id === 'favorites') state.favorites = list.toArray().map(song => song.id);
}
function toggleFavorite(id) {
  const at = state.favorites.indexOf(id);
  if (at >= 0) state.favorites.splice(at, 1); else state.favorites.push(id);
  lists.set('favorites', new DoublyLinkedList(state.favorites.map(getSong).filter(Boolean)));
  renderPage(); updatePlayerUI(); persist();
  showToast(at >= 0 ? 'Removed from favourites.' : 'Added to favourites.');
}
function addToQueue(id) {
  if (!getSong(id)) return;
  upNextQueue.enqueue(id); state.queue = upNextQueue.toArray(); persist(); renderPage();
  showToast('Added to Up Next.');
}
function createPlaylist() {
  const name = window.prompt('Name your playlist:');
  if (name === null) return;
  if (!name.trim()) { showToast('Playlist name cannot be empty.'); return; }
  const id = `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  state.userPlaylists.push({ id, name: name.trim(), songIds: [] });
  rebuildLists(); state.route = `playlist:${id}`; persist(); renderAll(); showToast('Playlist created.');
}
function renamePlaylist(id) {
  const playlist = state.userPlaylists.find(item => item.id === id);
  if (!playlist) return;
  const name = window.prompt('Rename playlist:', playlist.name);
  if (name === null) return;
  if (!name.trim()) { showToast('Playlist name cannot be empty.'); return; }
  playlist.name = name.trim(); persist(); renderAll(); showToast('Playlist renamed.');
}
function deletePlaylist(id) {
  const playlist = state.userPlaylists.find(item => item.id === id);
  if (!playlist || !window.confirm(`Delete “${playlist.name}”? This does not delete the songs.`)) return;
  state.userPlaylists = state.userPlaylists.filter(item => item.id !== id);
  undoStack.items = undoStack.items.filter(item => item.playlistId !== id);
  if (state.currentPlaylistId === id) state.currentPlaylistId = 'library';
  if (state.route === `playlist:${id}`) state.route = 'playlists';
  rebuildLists(); persist(); renderAll(); showToast('Playlist deleted.');
}
function addSongToPlaylist(id, context) {
  if (context === 'library') {
    if (!state.userPlaylists.length) { showToast('Create a playlist first, then add tracks from the library.'); return; }
    if (state.userPlaylists.length === 1) { addSongToPlaylist(id, state.userPlaylists[0].id); return; }
    const choice = window.prompt(`Add to which playlist?\n${state.userPlaylists.map((item, i) => `${i + 1}. ${item.name}`).join('\n')}\nEnter a number:`);
    const index = Number(choice) - 1;
    if (Number.isInteger(index) && state.userPlaylists[index]) addSongToPlaylist(id, state.userPlaylists[index].id);
    else if (choice !== null) showToast('No matching playlist selected.');
    return;
  }
  const playlist = state.userPlaylists.find(item => item.id === context);
  if (!playlist) { showToast('Open a user playlist before adding tracks.'); return; }
  if (playlist.songIds.includes(id)) { showToast('That song is already in this playlist.'); return; }
  playlist.songIds.push(id);
  rebuildLists(); persist(); renderAll(); showToast(`Added to ${playlist.name}.`);
}
function removeSong(id, context) {
  const playlist = state.userPlaylists.find(item => item.id === context);
  if (!playlist) { showToast('Only songs in your playlists can be removed this way.'); return; }
  const list = lists.get(context);
  const index = playlist.songIds.indexOf(id);
  if (index < 0 || !list) return;
  const song = getSong(id);
  undoStack.push({ playlistId: context, playlistName: playlist.name, song, songId: id, index });
  list.delete(id); playlist.songIds.splice(index, 1);
  if (state.currentSongId === id && state.currentPlaylistId === context) {
    const nextNode = list.current;
    state.currentSongId = nextNode ? nextNode.value.id : null;
    if (nextNode) playSong(nextNode.value, context, false); else { stopCurrentSources(); updatePlayerUI(); }
  }
  persist(); renderAll(); showToast('Song removed. Use Undo delete to restore it.');
}
function undoDelete() {
  const entry = undoStack.pop();
  if (!entry) { showToast('Nothing to undo.'); return; }
  const playlist = state.userPlaylists.find(item => item.id === entry.playlistId);
  if (!playlist) { showToast('The original playlist no longer exists; undo was not applied.'); return; }
  playlist.songIds.splice(Math.max(0, Math.min(entry.index, playlist.songIds.length)), 0, entry.song.id);
  rebuildLists(); persist(); renderAll(); showToast(`Restored “${entry.song.title}”.`);
}
function moveSong(id, context, index) {
  const list = lists.get(context);
  const playlist = state.userPlaylists.find(item => item.id === context);
  if (!list || !playlist) return;
  list.move(id, Number(index));
  saveListOrder(context, list); persist(); renderAll(); showToast('Playlist order updated.');
}
function playList(id) {
  if (id.startsWith('shuffle:') && lists.has(id)) state.currentPlaylistId = id;
  else state.currentPlaylistId = id;
  const list = lists.get(id);
  if (!list || !list.head) { showToast('This playlist is empty. Add a song first.'); return; }
  list.current = list.head;
  playSong(list.current.value, id, false);
}
function renderAll() {
  const nav = document.getElementById('sidebar-playlists');
  nav.innerHTML = state.userPlaylists.map(item => `<button class="nav-link ${state.route === `playlist:${item.id}` ? 'active' : ''}" data-action="open-user-playlist" data-id="${escapeHtml(item.id)}"><span>♫</span>${escapeHtml(item.name)}</button>`).join('');
  renderPage(); updatePlayerUI();
}
function routeTo(route) { state.route = route; renderPage(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function handleAction(action, target) {
  const id = target.dataset.id;
  if (action === 'play-song') {
    const context = target.dataset.context || 'library';
    if (context === 'favorites' || context === 'recent' || context === 'queue') {
      const song = getSong(id);
      const tempId = `view:${context}`;
      const items = getSongsForRoute();
      lists.set(tempId, new DoublyLinkedList(items)); state.currentPlaylistId = tempId;
      const list = lists.get(tempId); list.setCurrent(id);
      playSong(song, tempId, false);
    } else playSong(getSong(id), context, false);
  } else if (action === 'play-list') playList(id);
  else if (action === 'favorite') toggleFavorite(id);
  else if (action === 'queue-add') addToQueue(id);
  else if (action === 'queue-remove') {
    const items = upNextQueue.toArray(); items.splice(Number(target.dataset.index), 1); upNextQueue = new Queue(items); state.queue = items; persist(); renderPage();
  } else if (action === 'queue-clear') { upNextQueue = new Queue(); state.queue = []; persist(); renderPage(); }
  else if (action === 'create-playlist') createPlaylist();
  else if (action === 'open-user-playlist') routeTo(`playlist:${id}`);
  else if (action === 'open-featured') {
    state.currentPlaylistId = id;
    const item = featured.find(entry => entry.id === id);
    if (item) state.category = item.category;
    routeTo('library');
  }
  else if (action === 'rename-playlist') renamePlaylist(id);
  else if (action === 'delete-playlist') deletePlaylist(id);
  else if (action === 'add-song') addSongToPlaylist(id, target.dataset.context);
  else if (action === 'remove-song') removeSong(id, target.dataset.context);
  else if (action === 'undo') undoDelete();
  else if (action === 'move-song') moveSong(id, target.dataset.context, target.dataset.index);
  else if (action === 'toggle-play') togglePlay();
  else if (action === 'next') advanceNext();
  else if (action === 'previous') advancePrevious();
  else if (action === 'shuffle') shuffleCurrent();
  else if (action === 'repeat') {
    state.repeat = state.repeat === 'off' ? 'one' : state.repeat === 'one' ? 'all' : 'off';
    persist(); updatePlayerUI(); showToast(`Repeat ${state.repeat}.`);
  } else if (action === 'toggle-current-favorite') {
    if (state.currentSongId) toggleFavorite(state.currentSongId); else showToast('Choose a song first.');
  } else if (action === 'clear-history') {
    if (!window.confirm('Clear recently played history?')) return;
    state.history = []; recentStack = new Stack(); rebuildLists(); persist(); renderAll();
  } else if (action === 'sort-direction') {
    state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc'; renderPage();
  }
}
function startProgressTimer() {
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    const song = getSong(state.currentSongId);
    if (!song) return;
    let current = 0, duration = 0;
    try {
      if (song.sourceType === 'audio') {
        const audio = document.getElementById('audio-player'); current = audio.currentTime || 0; duration = audio.duration || 0;
      } else if (youtube && youtubeReady) { current = youtube.getCurrentTime() || 0; duration = youtube.getDuration() || 0; }
    } catch (_) { return; }
    if (!Number.isFinite(duration) || duration <= 0) return;
    document.getElementById('seek').value = Math.round(current / duration * 1000);
    document.getElementById('elapsed').textContent = formatTime(current);
    document.getElementById('duration').textContent = formatTime(duration);
  }, 500);
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
function installPlayerApi() {
  if (!window.YT || !window.YT.Player) return;
  youtube = new YT.Player('youtube-player', {
    width: '174', height: '98', videoId: '',
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
    events: {
      onReady: event => {
        youtubeReady = true;
        clearTimeout(youtubeLoadTimer);
        event.target.setVolume(Math.round(state.volume * 100));
        const pendingSong = getSong(pendingYoutubeSongId);
        pendingYoutubeSongId = null;
        if (pendingSong && pendingSong.id === state.currentSongId) {
          youtube.loadVideoById(pendingSong.source);
          youtube.setVolume(Math.round(state.volume * 100));
          youtube.playVideo();
          state.isPlaying = true;
          setMessage('Loading official YouTube upload…', false);
          setVideoLabel('Loading official label upload');
          updatePlayerUI();
          startProgressTimer();
        } else {
          setVideoLabel('Ready when you are');
        }
      },
      onStateChange: event => {
        if (event.data === YT.PlayerState.PLAYING) { state.isPlaying = true; setMessage('Playing YouTube video.', false); updatePlayerUI(); }
        if (event.data === YT.PlayerState.PAUSED) { state.isPlaying = false; updatePlayerUI(); }
        if (event.data === YT.PlayerState.ENDED) advanceNext();
      },
      onError: event => {
        pendingYoutubeSongId = null;
        clearTimeout(youtubeLoadTimer);
        state.isPlaying = false; updatePlayerUI();
        const messages = { 2: 'Invalid YouTube video ID.', 5: 'This video cannot be played in the HTML player.', 100: 'Video not found or unavailable.', 101: 'The label upload does not allow embedded playback.', 150: 'The label upload does not allow embedded playback.', 153: 'YouTube could not verify this page. Open the song directly on YouTube.' };
        const message = messages[event.data] || `YouTube playback failed (error ${event.data}).`;
        setYoutubeFallback(getSong(state.currentSongId));
        setMessage(message, true); setVideoLabel('Playback unavailable'); showToast(message);
      }
    }
  });
}
window.installPlayerApi = installPlayerApi;
if (window.YT && window.YT.Player) installPlayerApi();

document.addEventListener('click', event => {
  const route = event.target.closest('[data-route]');
  const actionElement = event.target.closest('[data-action]');
  if (route) { event.preventDefault(); routeTo(route.dataset.route); return; }
  if (actionElement) {
    event.stopPropagation();
    handleAction(actionElement.dataset.action, actionElement);
    return;
  }
  const card = event.target.closest('.mix-card');
  if (card) handleAction('open-featured', card);
});
document.getElementById('page-content').addEventListener('click', event => {
  const row = event.target.closest('.song-name');
  if (row && !event.target.closest('button')) handleAction('play-song', row);
});
document.getElementById('page-content').addEventListener('change', event => {
  if (event.target.id === 'category-filter') { state.category = event.target.value; renderPage(); }
  if (event.target.id === 'sort-select') { state.sortBy = event.target.value; renderPage(); }
});
document.getElementById('page-content').addEventListener('input', event => {
  if (event.target.id === 'library-search') {
    state.search = event.target.value;
    const cursor = event.target.selectionStart;
    renderPage();
    const next = document.getElementById('library-search');
    next.focus(); next.setSelectionRange(cursor, cursor);
  }
});
document.getElementById('global-search').addEventListener('input', event => {
  state.search = event.target.value;
  if (state.route !== 'library') state.route = 'library';
  renderPage();
  const local = document.getElementById('library-search');
  if (local) { local.value = state.search; local.focus(); local.setSelectionRange(local.value.length, local.value.length); }
});
document.getElementById('volume').addEventListener('input', event => {
  state.volume = Number(event.target.value);
  document.getElementById('audio-player').volume = state.volume;
  if (youtube && youtubeReady) youtube.setVolume(Math.round(state.volume * 100));
  persist();
});
document.getElementById('seek').addEventListener('input', event => {
  const ratio = Number(event.target.value) / 1000;
  const song = getSong(state.currentSongId);
  if (!song) return;
  if (song.sourceType === 'audio') {
    const audio = document.getElementById('audio-player');
    if (Number.isFinite(audio.duration)) audio.currentTime = ratio * audio.duration;
  } else if (youtube && youtubeReady) {
    const duration = youtube.getDuration();
    if (duration) youtube.seekTo(ratio * duration, true);
  }
});
document.getElementById('audio-player').addEventListener('ended', advanceNext);
document.getElementById('audio-player').addEventListener('error', () => {
  const audio = document.getElementById('audio-player');
  if (audio.src) { state.isPlaying = false; updatePlayerUI(); setMessage('Audio file failed to load. Check its path and confirm you have permission to use it.', true); }
});
document.getElementById('audio-player').addEventListener('play', () => { state.isPlaying = true; updatePlayerUI(); });
document.getElementById('audio-player').addEventListener('pause', () => { state.isPlaying = false; updatePlayerUI(); });
document.addEventListener('keydown', event => {
  if (event.target.matches('input,textarea,select')) return;
  if (event.code === 'Space') { event.preventDefault(); togglePlay(); }
  if (event.altKey && event.code === 'ArrowRight') advanceNext();
  if (event.altKey && event.code === 'ArrowLeft') advancePrevious();
});

runDsaConsoleTests();
loadSavedState();
rebuildLists();
document.getElementById('volume').value = state.volume;
renderAll();
setMessage('Pick a track to begin.', false);
