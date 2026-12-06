---
title: "Quarto, Jupyter e Colab: relatórios e apresentações feitos a partir do código"
autor: matheus
categoria: Ferramentas
resumo: "O minicurso de Quarto que demos a convite da Laplace Consultoria e uma comparação entre as ferramentas que juntam texto, código e resultado num só arquivo."
imagem: /assets/eventos/2026-minicurso-quarto/turma-minicurso-quarto.jpg
imagem_alt: Turma do minicurso de Quarto com a bandeira da Laplace Consultoria
---

Em 2006, um grupo da Universidade Duke publicou na Nature Medicine um método para prever, a partir da atividade de genes em células de tumor, qual quimioterapia funcionaria em cada paciente. Dois bioestatísticos do MD Anderson Cancer Center, no Texas, Keith Baggerly e Kevin Coombes, tentaram refazer a análise para usá-la com os próprios pacientes. Não conseguiram chegar aos mesmos números.

Ao reconstruir o caminho a partir dos dados brutos, os dois encontraram erros miúdos: listas de genes deslocadas uma linha em relação aos rótulos, pacientes sensíveis e resistentes com os rótulos trocados. É o tipo de engano que acontece quando resultados passam de um programa para uma planilha e da planilha para um artigo. Eles chamaram o trabalho de bioinformática forense e o publicaram no Annals of Applied Statistics em 2009. Em 2010, a Duke encerrou os ensaios clínicos que usavam o método, e anos depois o governo americano concluiu que um dos autores tinha cometido má conduta científica.

Para quem trabalha com dados, a parte mais útil da história é o que veio depois. A reanálise de Baggerly e Coombes foi entregue em Sweave, um formato que junta, num único arquivo, o texto do relatório e o código em R que produz cada número e cada figura. Qualquer pessoa podia baixar e rodar. Depois do caso, Baggerly contou que o grupo de bioinformática do MD Anderson passou a exigir que os relatórios fossem preparados assim.

Quase todo mundo que analisa dados já trabalhou do outro jeito. Roda a análise num programa, copia a tabela para o Word, exporta o gráfico como imagem e cola no PowerPoint. Funciona até alguém pedir uma mudança pequena, como tirar um ponto atípico, incluir o mês que acabou de fechar ou trocar a escala de um eixo. Aí cada número do documento precisa ser caçado e atualizado à mão, e basta esquecer um para o relatório discordar de si mesmo. (O nome do arquivo costuma registrar a gravidade da situação: `relatorio_final_v3_agora_vai.docx`.)

A alternativa tem nome desde 1984, quando o cientista da computação Donald Knuth propôs a programação letrada: escrever texto e código no mesmo arquivo, de modo que o documento final seja gerado, e não montado à mão. Na estatística, a ideia chegou com o Sweave, de Friedrich Leisch, em 2002, e seguiu com o knitr, de Yihui Xie, e com o R Markdown. Em 2022, a Posit, empresa que faz o RStudio, lançou o Quarto, que leva o mesmo princípio para além do R.

Foi sobre o Quarto o [minicurso que demos no dia 28 de novembro]({{ '/eventos/' | relative_url }}#minicurso-quarto-2026), a convite da Laplace Consultoria, a empresa júnior do IME/UFU. Foram quatro horas na Vila Digital do bloco 3Q, abertas a quem nunca tinha usado R. A partir de um conjunto de dados sobre pinguins e de alguns arquivos de texto escritos pelos próprios participantes, saíram quatro produtos: um relatório em HTML, com sumário e código que se esconde com um clique, o mesmo relatório em PDF, uma apresentação de slides para o navegador, com gráfico interativo, e outra em PDF, feita com beamer. Mudar um dado ou um filtro e renderizar de novo atualiza os quatro de uma vez. O material completo (slides, apostila e a pasta usada em aula) está [aberto para quem quiser refazer o curso](https://matheusguerrero.github.io/minicurso-quarto/). Agradecemos à Laplace pelo convite.

![A turma do minicurso com a bandeira da Laplace Consultoria]({{ '/assets/eventos/2026-minicurso-quarto/turma-minicurso-quarto.jpg' | relative_url }})
*A turma do minicurso na Vila Digital, com a bandeira da Laplace Consultoria.*

O Quarto tem companhia. Quem vem do Python provavelmente conhece o Jupyter, e quem já fez uma disciplina com programação no navegador talvez tenha usado o Google Colab. As três ferramentas juntam texto, código e resultado, mas foram pensadas para momentos diferentes do trabalho.

O Jupyter nasceu em 2014 a partir do IPython, e o nome junta Julia, Python e R. Um notebook é uma sequência de células que você roda uma a uma, vendo o resultado logo abaixo, o que é ótimo para explorar dados. O risco mora na mesma liberdade. As células podem ser rodadas em qualquer ordem, e o notebook guarda o resultado da última vez, sem guardar a receita de como se chegou a ele. Em 2019, João Felipe Pimentel, Leonardo Murta e Vanessa Braganholo, da Universidade Federal Fluminense, com Juliana Freire, da Universidade de Nova York, tentaram rodar de novo 863.878 notebooks públicos do GitHub. Só 24% rodaram sem erro, e só 4% chegaram aos mesmos resultados que estavam salvos. (Um estudo posterior dos mesmos autores ponderou que parte das falhas vinha das condições do teste, como rodar todos os notebooks no mesmo ambiente. Ainda assim, quatro em cada cem dá o que pensar.)

O Google Colab é um Jupyter hospedado nos servidores do Google. Não exige instalar nada, abre no navegador, é compartilhado como um documento do Drive e oferece processamento gratuito, com limites, inclusive placas gráficas para quem treina modelos. A linguagem padrão é Python, e há também um ambiente para R. O preço da conveniência é que a sessão expira depois de um tempo parada e leva junto os arquivos que não foram salvos no Drive, e o notebook continua sujeito ao problema da ordem das células.

O Quarto fica no outro extremo. O arquivo é texto puro, roda sempre de cima para baixo, numa sessão limpa, e o documento só sai quando todo o código funciona. Do mesmo arquivo saem HTML, PDF, Word, slides em revealjs, beamer ou PowerPoint, sites e livros, com código em R, Python ou Julia. Ele também renderiza notebooks do Jupyter, então as ferramentas podem trabalhar juntas: explorar no notebook e entregar no Quarto. Em troca, pede instalação no computador e, para gerar PDF, um LaTeX ou o Typst, e a primeira tarde com ele costuma ter algumas mensagens de erro a mais.

| Ferramenta | Onde roda | Linguagens | O que entrega | Cuidado com |
|---|---|---|---|---|
| Quarto | No computador (RStudio, VS Code, Positron) | R, Python, Julia e Observable | Relatórios em HTML, PDF e Word, slides, sites, livros e painéis | Instalação local; PDF depende de LaTeX ou Typst |
| R Markdown | RStudio | Principalmente R | Relatórios em HTML, PDF e Word e slides | Continua mantido, mas as novidades vão para o Quarto |
| Jupyter | Navegador, no computador ou num servidor | Python e dezenas de outras linguagens | Notebook interativo, que exporta para HTML e PDF | Células rodadas fora de ordem; arquivo difícil de revisar no Git |
| Google Colab | Navegador, nos servidores do Google | Python, com opção de R | Notebook compartilhável, com processamento gratuito limitado | Sessão que expira; conta Google; a mesma questão de ordem do Jupyter |

Quem trabalha com dados, seja cientista de dados ou estatístico, deveria dominar pelo menos uma ferramenta que gera o documento a partir do código, e entender a diferença entre as duas famílias, a do notebook e a do documento renderizado. O motivo é bem prático. Relatório de consultoria, trabalho de conclusão de curso, artigo e apresentação para a diretoria um dia voltam com um pedido de alteração, e quem tem a análise e o texto no mesmo arquivo resolve em minutos o que, do outro jeito, custaria uma tarde e uma boa chance de erro. Há também uma questão de confiança. Um relatório que qualquer colega consegue refazer do zero é um relatório que pode ser conferido, e a estatística depende disso mais do que costuma admitir.

Baggerly e Coombes precisaram reconstruir, quase por engenharia reversa, uma análise que ninguém tinha registrado direito. A solução que o grupo deles adotou depois coube numa manhã de sábado. Quem saiu da Vila Digital com os quatro arquivos renderizados já trabalha do jeito que o MD Anderson passou a exigir.
