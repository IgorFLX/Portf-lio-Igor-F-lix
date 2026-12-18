# Portfólio de Igor Félix

Site pessoal com apresentação, projetos, habilidades, trajetória e contato.

**Online:** https://igorflx.github.io/Portf-lio-Igor-F-lix/

## Tecnologias
HTML, CSS e JavaScript puros, sem framework nem etapa de build. Hospedado no GitHub Pages.

- **Animações:** canvas 2D (malha de pontos na abertura e constelação de fundo), `IntersectionObserver` para a entrada das seções e transições em CSS.
- **Carrossel de projetos** com rolagem por encaixe (`scroll-snap`) e efeito 3D.
- **Demonstração interativa do Painel da Doca** com dados fictícios, escrita em JavaScript.
- **Habilidades** com filtro por área e anéis de nível em SVG.
- Layout responsivo, do celular ao monitor, e respeito a `prefers-reduced-motion`.

## Estrutura
```
index.html   conteúdo e marcação
style.css    estilos e animações
script.js    interações (terminal, contadores, carrossel, filtro, demonstração)
img/         capturas de tela dos projetos e certificado
favicon.svg  ícone da aba
og.png       imagem de prévia para WhatsApp e LinkedIn
```

## Como rodar localmente
Basta abrir o `index.html` no navegador. Para servir por HTTP:

```bash
python3 -m http.server 8000
```

Depois acesse http://localhost:8000.

## Observações
Os dados exibidos nas demonstrações dos projetos são fictícios.
