const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de cabeceras para engañar a la web original
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://rojadirectaplay.com/'
};

// Ruta para decodificar Azteca 7
app.get('/azteca7', async (req, res) => {
    try {
        // 1. Entramos a la web intermediaria que descubrimos hoy
        const urlObjetivo = 'https://la14hd.com/vivo/canal.php?stream=azteca7';
        const response = await axios.get(urlObjetivo, { headers: HEADERS, timeout: 5000 });
        const html = response.data;

        // 2. Buscamos con una expresión regular la URL que termine en .m3u8?token=...
        // El script de la página suele guardarlo en una variable o un iframe
        const regexToken = /(https:\/\/.*\.m3u8\?token=[a-zA-Z0-9\-_=]+)/g;
        const matches = html.match(regexToken);

        if (matches && matches.length > 0) {
            const linkRealConToken = matches[0];
            console.log("¡Token extraído con éxito!", linkRealConToken);
            
            // 3. Redirigimos la app directamente al stream final
            return res.redirect(linkRealConToken);
        } else {
            return res.status(404).send("No se pudo extraer el token dinámico en este momento.");
        }
    } catch (error) {
        console.error(error);
        return res.status(500).send("Error en el servidor proxy: " + error.message);
    }
});

// Ruta para TNT Sports (TVTVHD)
app.get('/tntsports', async (req, res) => {
    try {
        const urlObjetivo = 'https://tvtvhd.com/canales.php?stream=tntsports';
        const response = await axios.get(urlObjetivo, { headers: HEADERS, timeout: 5000 });
        const html = response.data;

        // Buscamos el origen del video .m3u8 dentro de los scripts de tvtvhd
        const regexToken = /(https:\/\/.*\.m3u8\?token=[a-zA-Z0-9\-_=]+)/g;
        const matches = html.match(regexToken);

        if (matches && matches.length > 0) {
            return res.redirect(matches[0]);
        } else {
            return res.status(404).send("Token de TNT Sports no encontrado.");
        }
    } catch (error) {
        return res.status(500).send("Error: " + error.message);
    }
});

app.listen(PORT, () => {
    console.log(`Servidor Decodificador corriendo en puerto ${PORT}`);
});