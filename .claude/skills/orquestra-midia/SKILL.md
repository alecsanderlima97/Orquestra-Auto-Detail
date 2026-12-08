---
name: orquestra-midia
description: Gerar ou editar imagens e vídeos com IA para sites e sistemas da Orquestra.cs e dos clientes (hero, banner, fundo, ilustração, vídeo curto, post). Use quando pedirem imagem, foto, banner, vídeo ou ilustração para um site ou tela.
---

# Mídia com IA (Orquestra.cs)

Fonte única: `padroes/skills/orquestra-midia/SKILL.md` no PORTAL-ORQUESTRA.CS.

## 1. Antes de gerar

- Descubra a marca do projeto (cores, fontes, logo, tom) no CSS e nas imagens existentes. Site de cliente segue a marca do cliente.
- Defina onde a imagem vai (hero, card, fundo), proporção e tamanho final.
- Custo: gerar imagem gasta créditos; vídeo gasta bem mais. Peça confirmação antes de vídeo, de lote (mais de 4 imagens) ou de modelo caro. Uma geração por vez; não repita a chamada para "tentar de novo" sem avisar.

## 2. O que NÃO gerar

- Pessoa real identificável (cliente, funcionário, famoso) sem autorização escrita.
- Produto do cliente "inventado" como se fosse foto real (perfume, carro, peça, madeira do estoque). Produto real = foto real. IA só para fundo, ambiente ou ilustração assumida.
- "Antes e depois", resultado de serviço, depoimento, fachada ou equipe que não existem.
- Logotipo, marca registrada ou personagem de terceiros.
- Texto importante dentro da imagem (preço, telefone, CNPJ): coloque em HTML.

## 3. Ferramentas (use a que estiver conectada)

- Imagem: ElevenLabs `creative_generate_image` / `creative_edit_image`; Vercel AI Gateway `generate_ai_gateway_image`; Canva `generate-image` para peças de redes sociais.
- Vídeo: ElevenLabs `creative_generate_video` ou skill `kling-ai` (confirme custo antes).
- Remover fundo: Canva `remove-background`.
- Leia o guia do modelo antes de usar um modelo novo. Prompts em inglês costumam render melhor; descreva luz, enquadramento, lente e estilo, e peça "no text, no logo".

## 4. Entregar no projeto

- Converta para WebP (ou AVIF) com qualidade ~80; gere 2 larguras quando for hero (ex.: 1600 e 800) e use `srcset`/`sizes` ou `next/image`.
- Hero até ~250 KB; demais imagens até ~120 KB. Vídeo de fundo: MP4 H.264 mudo, até ~3 MB, com `poster`, `playsinline`, `muted`, e pausado com `prefers-reduced-motion`.
- Sempre `width`/`height` (evita salto de layout), `loading="lazy"` fora da primeira dobra, e `alt` em pt-BR descrevendo a imagem (vazio só se for decorativa).
- Nome de arquivo descritivo em minúsculas (`hero-galpao-madeira.webp`).
- Registre a origem em `MIDIA.md` na raiz do projeto (crie se não existir): arquivo, ferramenta e modelo, data, prompt resumido, "gerada por IA".

## 5. Relatório

Diga quais arquivos entraram, onde aparecem, o tamanho de cada um e quanto foi gerado (para o controle de custo). Mostre um print da tela quando possível.
