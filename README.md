# Baixar Thumbnail do YouTube

Site estático para encontrar e baixar thumbnails de vídeos do YouTube. O projeto funciona inteiramente no navegador, sem API key, cadastro ou servidor.

## Usar localmente

Abra `index.html` no navegador ou sirva a pasta com qualquer servidor HTTP estático.

## Publicar no GitHub Pages

O workflow em `.github/workflows/pages.yml` publica automaticamente o conteúdo do repositório no GitHub Pages quando há um push para `main`.

Em um fork ou em um repositório novo, confirme em **Settings → Pages** que a origem está configurada como **GitHub Actions**.

## Compatibilidade

Aceita links de vídeos nos formatos `youtube.com/watch`, `youtu.be`, `youtube.com/shorts`, `youtube.com/embed` e `youtube.com/live`, além do ID do vídeo sozinho. As resoluções exibidas dependem da disponibilidade da thumbnail no YouTube.

## Aviso

As thumbnails pertencem aos seus autores. Este projeto não é afiliado ao YouTube.
