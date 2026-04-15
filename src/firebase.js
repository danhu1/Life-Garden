import { initializeApp } from 'firebase/app'
import { getDatabase, ref, set, onValue } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyCpHMyPghZLH1vW-s9zL4GfytxaqWR3hx8",
  authDomain: "life-garden-f5238.firebaseapp.com",
  databaseURL: "https://life-garden-f5238-default-rtdb.firebaseio.com",
  projectId: "life-garden-f5238",
  storageBucket: "life-garden-f5238.firebasestorage.app",
  messagingSenderId: "671802626786",
  appId: "1:671802626786:web:29456c6f63fe54ea3644bb",
  measurementId: "G-8DF366YLDC"
}

const app = initializeApp(firebaseConfig)
const db = getDatabase(app)

const WORLD_KEY = 'lifegarden_v1'

// Firebase converts arrays to objects {0:.., 1:..}, this converts back
function normalize(world) {
  if (!world || !world.users) return { users: {} }
  const users = {}
  for (const [uname, ud] of Object.entries(world.users)) {
    const projects = Object.values(ud.projects || {}).map(p => ({
      ...p,
      tasks: Object.values(p.tasks || {}).map(t => ({
        ...t,
        checkins: Object.values(t.checkins || {})
      }))
    }))
    users[uname] = { ...ud, projects }
  }
  return { ...world, users }
}

export async function loadWorld() {
  return new Promise((resolve) => {
    const worldRef = ref(db, WORLD_KEY)
    onValue(worldRef, (snapshot) => {
      resolve(normalize(snapshot.val()) || { users: {} })
    }, { onlyOnce: true })
  })
}

export async function saveWorld(world) {
  const worldRef = ref(db, WORLD_KEY)
  await set(worldRef, world)
}
