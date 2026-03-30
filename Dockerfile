FROM node:18-slim
WORKDIR /app
COPY package.json .
RUN npm install
COPY app.js .
COPY PeMSD7_M_Station_Info.csv .
CMD ["node", "app.js"]