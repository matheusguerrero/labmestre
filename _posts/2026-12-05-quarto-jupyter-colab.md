---
title: "Quarto, Jupyter e Colab: relatórios e apresentações feitos a partir do código"
autor: matheus
categoria: Ferramentas
resumo: "Um pouco sobre o minicurso de Quarto que dei a convite da Laplace Consultoria e sobre quando vale a pena usar cada uma dessas ferramentas."
imagem: /assets/eventos/2026-minicurso-quarto/turma-minicurso-quarto.jpg
imagem_alt: Turma do minicurso de Quarto com a bandeira da Laplace Consultoria
---

No último sábado (28/11), dei um [minicurso de Quarto]({{ '/eventos/' | relative_url }}#minicurso-quarto-2026) a convite da Laplace Consultoria, a empresa júnior do Instituto de Matemática e Estatística da UFU. Foram quatro horas na Vila Digital, no bloco 3Q, e o curso foi pensado para que mesmo quem nunca tivesse usado R pudesse acompanhar.

Usamos uma base de dados sobre pinguins para aprender a produzir relatórios em HTML e PDF e apresentações em dois formatos: reveal.js, que permite incluir gráficos interativos nos slides, e beamer, para quem prefere apresentações em PDF. O relatório em HTML tinha, inclusive, a opção de esconder o código e exibi-lo apenas quando o leitor quisesse consultá-lo.

![Relatório em HTML feito com Quarto, com o código recolhido]({{ '/assets/blog/2026-12-quarto/quarto-relatorio-html.jpg' | relative_url }}){: .print}
*O relatório em HTML do minicurso. O código fica recolhido e aparece quando se clica em “Código”.*

Quem tiver interesse em aprender Quarto pode usar o [material do minicurso](https://matheusguerrero.github.io/minicurso-quarto/). Deixei disponíveis os slides, uma apostila e os arquivos necessários para fazer os exercícios.

![A turma do minicurso na Vila Digital, com a bandeira da Laplace Consultoria]({{ '/assets/eventos/2026-minicurso-quarto/turma-minicurso-quarto.jpg' | relative_url }})
*A turma do minicurso na Vila Digital, com a bandeira da Laplace Consultoria.*

Obrigado à Laplace pelo convite!

## Por que aprender Quarto?

Imagine que você tenha preparado um relatório para um cliente. Fez as análises no R ou no Python, copiou as tabelas para o Word e, como precisava também fazer uma apresentação, colocou alguns dos gráficos no PowerPoint. No dia seguinte, o cliente avisa que havia um erro na base de dados e envia uma nova versão. Quanto trabalho você terá para atualizar os dois documentos? E como saber se não se esqueceu de atualizar algum número no texto?

É para situações como essa que ferramentas como o [Quarto](https://quarto.org/) são particularmente úteis. O código que calcula os resultados faz parte do próprio documento. Uma vez corrigidos os dados, basta executar novamente a análise e renderizar os documentos.

A ideia não é nova. Donald Knuth propôs a programação letrada (*literate programming*) em 1984. Para quem trabalha com R, os antecedentes mais conhecidos do Quarto são o Sweave, desenvolvido por Friedrich Leisch em 2002, o knitr, de Yihui Xie, e o R Markdown. O Quarto foi lançado em 2022 pela Posit, a empresa responsável pelo RStudio, e permite trabalhar também com outras linguagens.

Há uma história bastante interessante sobre o uso do Sweave que vale a pena conhecer, sobretudo para quem pretende trabalhar com pesquisa.

Em 2006, pesquisadores da Universidade Duke publicaram na *Nature Medicine* um método que supostamente permitia identificar, a partir de dados de expressão gênica, quais pacientes responderiam melhor a determinados tratamentos quimioterápicos. Keith Baggerly e Kevin Coombes, dois bioestatísticos do MD Anderson Cancer Center, quiseram reproduzir a análise e acabaram encontrando vários problemas nos dados e nos procedimentos utilizados. Alguns eram surpreendentemente simples, como um deslocamento de uma posição nos identificadores dos genes e a inversão dos rótulos de sensibilidade e resistência a um medicamento.

O trabalho necessário para identificar esses erros deu origem a um [artigo publicado em 2009 no *Annals of Applied Statistics*](https://doi.org/10.1214/09-AOAS291). Os autores usaram Sweave para documentar a reanálise. Recomendo a leitura, mesmo para quem não tem interesse em bioinformática. As consequências, nesse caso, foram particularmente graves: ensaios clínicos baseados naquelas análises tiveram de ser interrompidos.

## E o Jupyter e o Google Colab?

Quem programa em Python provavelmente já conhece o [Jupyter](https://jupyter.org/). Há alguma sobreposição entre o que se pode fazer com um notebook do Jupyter e um documento do Quarto. A diferença que mais me interessa é a maneira como se executa o código.

No Jupyter, posso executar uma célula, examinar o resultado, voltar a uma célula anterior e modificar alguma coisa. Para explorar dados, isso é bastante conveniente. Mas posso também alterar uma célula sem executar novamente as que dependem dela. É perfeitamente possível salvar um notebook cujo código já não produz os resultados que estão nele.

![Notebook no JupyterLab com células executadas fora de ordem]({{ '/assets/blog/2026-12-quarto/jupyter-celulas-fora-de-ordem.jpg' | relative_url }}){: .print}
*Um notebook no JupyterLab com as células executadas fora de ordem (veja os números entre colchetes). Quem lê de cima para baixo pensa que 5.076 g é a massa média de todos os pinguins, mas o resumo foi calculado depois do filtro da última célula, que deixou só os da espécie Gentoo.*

Em 2019, [Pimentel e colaboradores](https://leomurta.github.io/papers/pimentel2019a.pdf), pesquisadores da UFF e da Universidade de Nova York, relataram os resultados de um estudo em que tentaram executar 863.878 notebooks públicos do GitHub. Aproximadamente 24% das execuções não apresentaram erros e apenas 4% reproduziram os resultados registrados nos notebooks. Os números precisam ser interpretados com algum cuidado, como os próprios autores discutem em um [artigo posterior](https://doi.org/10.1007/s10664-021-09961-9). Nem sempre é possível reconstruir o ambiente computacional em que um notebook foi desenvolvido.

O [Google Colab](https://colab.research.google.com/) é uma boa opção para ensinar Python sem ter de instalar os programas nos computadores dos alunos. Também é conveniente para trabalhos em grupo e para algumas aplicações de aprendizado de máquina, pois oferece acesso a GPUs, inclusive no plano gratuito (sujeito a limites de uso e disponibilidade). Há suporte a R, embora o Python seja a linguagem padrão. É preciso ter cuidado com os arquivos armazenados na sessão, que podem ser perdidos quando ela termina. Quanto à ordem de execução das células, temos o mesmo problema do Jupyter.

![O notebook de boas-vindas do Google Colab]({{ '/assets/blog/2026-12-quarto/google-colab.jpg' | relative_url }}){: .print}
*O notebook de boas-vindas do Google Colab, que roda no navegador. As células de código e os botões de compartilhar e copiar para o Drive são os mesmos de qualquer notebook do Colab.*

Um arquivo do Quarto (`.qmd`), por sua vez, é essencialmente um arquivo de texto. Ao renderizá-lo, o comportamento padrão é executar o código na ordem em que ele aparece no documento, sem depender dos objetos criados durante uma sessão interativa anterior. Outra vantagem é que fica bem mais fácil acompanhar as alterações no código e no texto usando o Git.

Além de relatórios em HTML, PDF e Word, o Quarto pode gerar apresentações (reveal.js, beamer e PowerPoint), sites, livros e dashboards. Funciona com R, Python, Julia e Observable JavaScript. Não é preciso usar o RStudio: VS Code e Positron também são opções. A instalação pode dar um pouco mais de trabalho, especialmente se você precisar configurar LaTeX ou Typst para produzir PDFs.

![Slide em reveal.js com gráfico interativo, feito com Quarto]({{ '/assets/blog/2026-12-quarto/quarto-slides-revealjs.jpg' | relative_url }}){: .print}
*Um dos slides em reveal.js do minicurso, gerado a partir dos mesmos dados do relatório. O gráfico é interativo no navegador.*

## R Markdown ou Quarto?

Para quem já trabalha com R Markdown, a transição para o Quarto é bastante natural. Ambos utilizam Markdown para a escrita do texto, Pandoc para a conversão dos documentos e knitr para a execução de código R.

A principal diferença é que o R Markdown nasceu dentro do ecossistema do R. Embora permita executar código em outras linguagens, ele depende do R para processar os documentos. O Quarto, por sua vez, foi concebido desde o início para ser independente da linguagem de programação. Um usuário de Python, por exemplo, pode produzir seus documentos sem sequer ter o R instalado.

Outra diferença interessante é que, no ecossistema do R Markdown, recorremos a pacotes como bookdown, blogdown e xaringan para produzir livros, blogs e apresentações, respectivamente. No Quarto, essas funcionalidades fazem parte do próprio sistema, com uma sintaxe de configuração bastante consistente entre os diferentes formatos.

Na prática, quem já sabe usar R Markdown tem pouco a aprender para começar a usar o Quarto. Inclusive, a maioria dos arquivos `.Rmd` pode ser renderizada pelo Quarto sem qualquer alteração.

## Qual usar?

Eu sugeriria aos alunos de Ciência de Dados e Estatística que aprendessem a usar pelo menos o Jupyter e o Quarto (o Colab é uma alternativa ao primeiro). Não é necessário escolher entre eles. Pode-se explorar uma base de dados em um notebook e preparar o relatório em Quarto. É possível, inclusive, renderizar um arquivo `.ipynb` diretamente com o Quarto. Nesse caso, para executar novamente as células durante a renderização, use:

```bash
quarto render analise.ipynb --execute
```

E uma sugestão para quem usa notebooks para entregar trabalhos de disciplinas: reinicie o kernel e execute todas as células, na ordem, antes de entregar o arquivo. Isso também vale para nós, pesquisadores. Para que outra pessoa consiga reproduzir uma análise, é importante disponibilizar, quando possível, os dados, o código e as informações sobre as dependências do ambiente computacional.

Se você nunca trabalhou dessa maneira, experimente fazer o próximo relatório de uma disciplina em Quarto. É uma boa oportunidade para aprender a ferramenta antes de precisar escrever um TCC, um artigo ou um relatório de consultoria com dezenas de tabelas e gráficos.
