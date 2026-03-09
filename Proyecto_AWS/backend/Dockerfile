# 1.Imagen ligera de linux(Alpine) que ya tienen Node.js
FROM node:20-alpine

# 2.Crear la carpeta /app dentro del contenedor y nos movemso ahí
WORKDIR /app

# 3.Copiamos solo los archivos package.json y packege-lock.json
COPY package*.json  ./

# 4.Instalamos las dependencias exactas para el entorno de linux 
RUN npm install 

# 5.Copiamos el resto del codigo (index.js, etc.)
COPY . .

# 6.Abrimos el puerto 3000, definido en el index.js 
EXPOSE 3000

# 7.Comando para encender el servidor cuando el contenedor arranque
CMD [ "node", "index.js" ]




