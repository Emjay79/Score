# Patch note

Registro giornaliero degli aggiornamenti di **Segnapunti Arco**.

Gli aggiornamenti vengono raggruppati per giorno. Se durante lo stesso giorno vengono eseguite più modifiche, tutte vengono riportate nella relativa sezione senza creare sezioni separate per ogni intervento.
Formato: `## YYYY-MM-DD` seguito dall'elenco degli aggiornamenti della giornata.

## 2026-12-27

- Dopo la modifica di una volée passata, il segnapunti riprende dall'arciere e dalla volée in cui ci si trovava prima della correzione.
- Limitato lo score "18 m" alle sessioni impostate a 18 metri.
- Aggiornata l'informativa privacy: chiariti il permesso Dropbox di sola scrittura e la conservazione temporanea del token in memoria; rimossi gli errori di parentesi su nome ed email.
- Aggiunti manifest, icone e service worker per rendere l'app installabile e utilizzabile offline, includendo nella cache la libreria PDF.
- Mostrata l'opzione compound solo con bersagli indoor da 40 cm.
- Aggiunto allo storico il grafico dell'andamento della media freccia per arciere.
- Modificato il CSV per esportare ogni freccia in una colonna separata.
- Dopo una correzione avviata dallo score finale, il pulsante "Conferma volée" riporta allo score invece che all'inserimento.
- Aggiornata al 27 dicembre 2026 la data di ultimo aggiornamento dell'informativa privacy.
- Aggiunti filtri per bersaglio e distanza al grafico dello storico, per confrontare sessioni omogenee.
- Modificata la strategia del service worker: risorse locali aggiornate dalla rete con fallback alla cache offline.
- Aggiunto il timer di tiro manuale negli allenamenti, disattivabile in configurazione e con segnale acustico a fine tempo.
- Aggiunto il blocco schermo tramite Wake Lock durante l'inserimento delle volée, con riacquisizione al ritorno nell'app.

## 2026-12-26

- Riscritto il README con descrizione del progetto, funzionalità, istruzioni d'uso, struttura, privacy e configurazione Dropbox.
- Aggiunti cinque screenshot alla documentazione del README.
- Ridotto del 25% lo zoom automatico della vista sul bersaglio triplo.
- Creato `patch-note.md` come registro degli aggiornamenti.
- Modificato il README per collegare il registro degli aggiornamenti.
- Convertito il registro in formato giornaliero, con tutti gli interventi della giornata raccolti nella stessa sezione.
- Disabilitate momentaneamente dalla configurazione della nuova sessione le scelte dei bersagli da tiro di campagna 80 cm e 40 cm.

