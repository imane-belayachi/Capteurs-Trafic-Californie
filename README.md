# Projet STGCN Carte - Capteurs de Trafic Californie

## Description

Ce projet permet de visualiser et analyser des données de trafic (capteurs en Californie) via une application Node.js avec intégration MongoDB et Docker.

---

## Accès à l'application

Une fois lancée, l'application est accessible ici :

```
http://localhost:3002/
```

---

## Accès à la base de données MongoDB

Interface web (admin) :

```
http://admin:pass@localhost:8083/db/stgcn_db/capteurs
```

---

## Aperçu de l'application

![Aperçu de l'application](./screenshot.png)

---

## Prérequis

* Node.js
* Git
* Docker (optionnel)

---

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/imane-belayachi/Capteurs-Trafic-Californie.git
cd Capteurs-Trafic-Californie
```

---

### 2. Installer les dépendances

```bash
npm install
```

---

### 3. Lancer l'application

```bash
node app.js
```

---

## Utilisation avec Docker

### Build

```bash
docker build -t stgcn-app .
```

### Run

```bash
docker run -p 3002:3002 stgcn-app
```

---

### Ou avec Docker Compose

```bash
docker-compose up --build
```

---

## Déploiement sur GitHub

```bash
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/imane-belayachi/Capteurs-Trafic-Californie.git
git push -u origin main
```

---

## Auteur

Imane Belayachi
