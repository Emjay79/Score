# Segnapunti arco

Webapp per segnare i punti nel tiro con l'arco, in allenamento o in gara.

## Esportazione su Dropbox

La scheda dello score offre l'esportazione CSV e PDF su Dropbox quando l'app e' aperta da `https://emjay79.github.io/Score/`. La configurazione Dropbox deve usare accesso **App folder**, il permesso `files.content.write` e questo redirect URI esatto: `https://emjay79.github.io/Score/`. L'autorizzazione usa OAuth PKCE; non inserire un App secret nel codice. I file vengono creati nella cartella dedicata dell'app Dropbox.