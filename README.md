# Segnapunti Arco

**Segnapunti Arco** è una webapp leggera per registrare e consultare i punteggi del tiro con l'arco durante allenamenti e gare. Funziona direttamente nel browser, è installabile su smartphone e desktop e, dopo il primo caricamento, può essere usata offline senza un backend.

Demo pubblica: https://emjay79.github.io/Score/

## Cosa è possibile fare

- Creare una sessione di allenamento o gara.
- Gestire fino a 12 arcieri, con nome e società.
- Scegliere tra i bersagli 122 cm, 80 cm, 80 cm ridotto 5-10, 40 cm indoor e bersaglio triplo verticale.
- Impostare numero di volée, frecce per volée e distanza.
- Selezionare la modalità compound indoor per i bersagli da 40 cm, con il 10 conteggiato solo nel cerchio interno.
- Usare un timer di tiro facoltativo negli allenamenti, con segnale acustico e 40 secondi per freccia.
- Mantenere acceso lo schermo durante l'inserimento dei punteggi, se il browser supporta Wake Lock.
- Inserire i punteggi dal tastierino colorato oppure toccando direttamente il bersaglio.
- Visualizzare totalizzazione, media freccia, progressivo e conteggi di 10, X e M.
- Correggere le frecce, spostarsi tra gli arcieri e modificare una volée già inserita.
- Visualizzare la media degli impatti sul bersaglio.
- Consultare lo storico delle sessioni salvate sul dispositivo e il grafico dell'andamento della media freccia per arciere, filtrabile per bersaglio e distanza.
- Esportare i dati in CSV (una colonna per freccia) o PDF e stampare lo score.
- Collegare Dropbox per salvare automaticamente CSV e PDF nell'App folder.
- Usare l'app con tema chiaro o scuro e con layout adattato ai dispositivi mobili.

## Screenshot

### Configurazione della sessione

L'utente sceglie la modalità, registra gli arcieri e configura bersaglio, volée e distanza.

![Configurazione della sessione](docs/screenshots/01-configurazione.png)

### Dati degli arcieri

È possibile aggiungere fino a 12 partecipanti e indicare la società.

![Configurazione degli arcieri](docs/screenshots/02-arcieri.png)

### Inserimento con il tastierino

Il tastierino usa i valori e i colori del bersaglio selezionato. Totale e media della volée vengono aggiornati subito.

![Inserimento dei punteggi](docs/screenshots/03-inserimento-tastierino.png)

### Inserimento sul bersaglio

In alternativa si può toccare o trascinare il dito sul bersaglio: il punteggio viene calcolato dalla posizione dell'impatto.

![Inserimento sul bersaglio](docs/screenshots/05-bersaglio.png)

### Tabella dello score

Lo score mostra tutte le volée, i totali progressivi, le medie e gli eventuali spazi per firme e marcature.

![Tabella dello score](docs/screenshots/04-score.png)

## Come usare l'app

1. Apri la pagina pubblica o avvia un server locale nella cartella del progetto.
2. Seleziona **Allenamento** oppure **Gara**.
3. Indica il numero di arcieri e inserisci nomi e società.
4. Scegli il tipo di bersaglio, il numero di volée, le frecce e la distanza.
5. Premi **Inizia a segnare**.
6. Inserisci i punteggi con il tastierino oppure scegli **Bersaglio**.
7. Premi **Conferma volée** per passare all'arciere successivo o alla volée successiva.
8. Usa **Vedi score** per controllare il riepilogo e esportarlo o salvarlo nello storico.


## Esportazione su Dropbox

La scheda dello score offre l'esportazione CSV e PDF su Dropbox quando l'app è aperta da `https://emjay79.github.io/Score/`.


## Privacy e dati

Sessioni, nomi, società e punteggi vengono salvati nel `localStorage` del browser. Lo sviluppatore non riceve automaticamente i dati inseriti. Cancellando i dati dell'app o del browser vengono eliminati anche la sessione e lo storico presenti sul dispositivo.

Per i dettagli sull'uso di Dropbox e Google Fonts consulta [privacy.html](privacy.html).

## Aggiornamenti

Gli aggiornamenti sono documentati giorno per giorno in [patch-note.md](patch-note.md).
