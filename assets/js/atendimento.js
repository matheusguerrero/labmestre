/* Calendário e aviso da próxima data, a partir de _data/ensino.yml */
(function () {
  "use strict";
  var a = JSON.parse(document.getElementById("dados-atendimento").textContent);
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var HORA = 36e5;
  var fora = a.sem_atendimento.map(function (s) { return s.data; });
  var datas = [];
  function iso(y, m, d) { return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0"); }
  function extenso(t) { var x = new Date(t); return (x.getUTCDate() === 1 ? "1º" : x.getUTCDate()) + " de " + MESES[x.getUTCMonth()]; }

  var ini = a.inicio.split("-").map(Number), fim = a.fim.split("-").map(Number), html = "";
  for (var y = ini[0], m = ini[1]; y * 12 + m <= fim[0] * 12 + fim[1]; m === 12 ? (y++, m = 1) : m++) {
    var vazio = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    var total = new Date(Date.UTC(y, m, 0)).getUTCDate();
    html += "<div><h3>" + MESES[m - 1] + '</h3><div class="atende-dias">' +
      "STQQSSD".split("").map(function (c) { return '<span class="sem">' + c + "</span>"; }).join("") + "<span></span>".repeat(vazio);
    for (var d = 1; d <= total; d++) {
      var s = iso(y, m, d), w = new Date(s + "T00:00Z").getUTCDay();
      var regra = a.dias.indexOf(w) > -1 && s >= a.inicio && s <= a.fim, nao = regra && fora.indexOf(s) > -1;
      if (regra && !nao) datas.push(s);
      html += '<span class="' + (nao ? "nao" : regra ? "tem" : "") + '"' +
        (regra ? ' title="' + (nao ? "Sem atendimento" : "Com atendimento") + '"' : "") + ">" + d + "</span>";
    }
    html += "</div></div>";
  }
  document.getElementById("meses").innerHTML = html;

  var agora = Date.now();
  var prox = datas.filter(function (s) { return Date.parse(s + "T" + a.ultimo_inicio + ":00-03:00") - agora >= a.antecedencia_min_horas * HORA; })[0];
  var texto;
  if (!prox) texto = "Os atendimentos deste semestre terminaram.";
  else {
    var t = Date.parse(prox + "T12:00Z"), abre = t - a.antecedencia_max_dias * 24 * HORA;
    texto = agora < abre - 12 * HORA
      ? "O próximo atendimento é em " + extenso(t) + ". As reservas abrem em " + extenso(abre) + "."
      : "Próxima data para reservar: " + SEMANA[new Date(t).getUTCDay()] + ", " + extenso(t) + ", se ainda houver vaga.";
  }
  document.getElementById("proxima").textContent = texto;
})();
