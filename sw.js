const addResourcesToCache = async (resources) => {
    const cache = await caches.open("Piano Maestro");
    await cache.addAll(resources);
};
  
self.addEventListener("install", (event) => {
    event.waitUntil(
        addResourcesToCache([
            "/sounds/",
            "/sounds/applause.mp3",
            "/pianosounds/*",
            "/images/pianoanimated.jpg",
            "/images/ear-music.png",
            "/images/quarter-tone.jpeg",
            "images/settings-icon.png",
            "/songs/*",
            "/svg/*",
            "https://cdn.jsdelivr.net/npm/chart.js"
        ])
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            if(response){
                return response
            }
            return fetch(event.request)
        })
    )
})