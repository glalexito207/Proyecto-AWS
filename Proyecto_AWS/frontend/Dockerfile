# 1. Usamos la misma imagen base de Linux con Node.js
FROM node:20-alpine

# 2. Creamos la carpeta de trabajo
WORKDIR /app

# 3. Copiamos los archivos de dependencias
COPY package*.json ./

# 4. Instalamos las dependencias
RUN npm install

# 5. Copiamos el resto del código fuente de React
COPY . .

# 6. Exponemos el puerto 5173 (El puerto por defecto de Vite)
EXPOSE 5173

# 7. El comando para arrancar Vite exponiendo la red al exterior (--host)
CMD ["npm", "run", "dev", "--", "--host"]