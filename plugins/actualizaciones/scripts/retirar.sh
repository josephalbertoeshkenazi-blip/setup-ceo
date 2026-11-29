#!/bin/bash
# Apaga una sola vez, en settings.json del dueño, las piezas que en 2.5 quedaron vacías. Se carga con "source"
# después de comun.sh y ajustes.sh.
#
#   retirar_viejos   CAMBIO: <p1>,<p2>... | SIN-CAMBIO | OMITIDO: <razón>
#   Razones de OMITIDO: sin-perl, sin-perl-json, settings-invalido (JSON malo o enlace roto), no-se-pudo-escribir.
# La marca limpieza-2.5 (en la carpeta de datos) solo se escribe con CAMBIO o SIN-CAMBIO: si algo falla, reintenta
# en la próxima sesión. Con la marca puesta no vuelve a tocar nada, aunque el dueño prenda una pieza a mano.
# Siempre sale 0.
RETIRADOS="negocios avisos programar sugerencias"

_RETIRAR_PERL='use strict; use warnings; use JSON::PP; use Cwd (); use File::Copy ();
my ($sf,$mk,$lista)=@ARGV;
binmode STDOUT,":utf8";
sub fin { print "$_[0]\n"; exit 0; }
sub crudo {
  my $f=shift;
  open(my $h,"<:raw",$f) or return undef;
  local $/; my $t=<$h>; close $h;
  return defined $t ? $t : "";
}
sub leer {
  my $t=crudo(shift);
  return undef unless defined $t;
  $t =~ s/^\xEF\xBB\xBF//;
  my $d=eval{JSON::PP->new->utf8->allow_nonref->decode($t)};
  return $d;
}
sub igual {
  my ($a,$b)=@_;
  return 1 if !defined $a && !defined $b;
  return 0 if !defined $a || !defined $b;
  return 0 if ref $a ne ref $b;
  if (ref $a eq "HASH") {
    return 0 unless keys %$a == keys %$b;
    for (keys %$a) { return 0 unless exists $b->{$_} && igual($a->{$_},$b->{$_}); }
    return 1;
  }
  if (ref $a eq "ARRAY") {
    return 0 unless @$a == @$b;
    for (0..$#$a) { return 0 unless igual($a->[$_],$b->[$_]); }
    return 1;
  }
  if (ref $a eq "JSON::PP::Boolean") { return (($a ? 1 : 0) == ($b ? 1 : 0)) ? 1 : 0; }
  return 0 if ref $a;
  return "$a" eq "$b" ? 1 : 0;
}

fin("OMITIDO: settings-invalido") if -l $sf && !-e $sf;
fin("SIN-CAMBIO") unless -e $sf;
my $sf_crudo=crudo($sf);
my $S=leer($sf);
fin("OMITIDO: settings-invalido") unless ref $S eq "HASH";
fin("SIN-CAMBIO") unless exists $S->{enabledPlugins};
fin("OMITIDO: settings-invalido") unless ref $S->{enabledPlugins} eq "HASH";

my @quitados;
for my $p (split " ", $lista) {
  my $k="$p\@$mk";
  if (exists $S->{enabledPlugins}{$k}) { delete $S->{enabledPlugins}{$k}; push @quitados,$p; }
}
fin("SIN-CAMBIO") unless @quitados;

my $real=-l $sf ? (Cwd::abs_path($sf) // $sf) : $sf;
my $json=JSON::PP->new->utf8->canonical->pretty->indent_length(2)->space_before(0);
my $antes=$real.".antes-de-setup-ceo";
my $tmp="$real.setup-ceo-tmp.$$";
umask 077;
my $ok=eval {
  die if -e $real && !-w $real;
  if (-f $real && !-e $antes) {
    File::Copy::copy($real,$antes) or die;
    my $m=(stat $real)[2]; chmod($m & 07777,$antes) if defined $m;
  }
  open(my $o,">:raw",$tmp) or die;
  my $t=$json->encode($S); $t.="\n" unless $t =~ /\n\z/; print $o $t; close $o or die;
  my $v=leer($tmp); die unless ref $v eq "HASH" && igual($v,$S);
  my $modo_orig=(stat $real)[2]; chmod($modo_orig & 07777,$tmp) if defined $modo_orig;
  # Si otro programa (Claude Code mismo) cambió settings después de leerlo, no se pisa: se intenta en la próxima sesión.
  my $ahora=crudo($real);
  die if defined($ahora) != defined($sf_crudo) || (defined $ahora && $ahora ne $sf_crudo);
  rename($tmp,$real) or die;
  1;
};
unless ($ok) { unlink $tmp; fin("OMITIDO: no-se-pudo-escribir"); }
fin("CAMBIO: ".join(",",@quitados));'

retirar_viejos() {
  local datos marca falta="" r
  datos="$(carpeta_datos)"; marca="$datos/limpieza-2.5"
  [ -e "$marca" ] && { echo "SIN-CAMBIO"; return 0; }
  if [ -n "${JSON_SIN_PERL:-}" ] || ! command -v perl >/dev/null 2>&1; then falta=sin-perl
  elif ! perl -MJSON::PP -e1 >/dev/null 2>&1; then falta=sin-perl-json
  fi
  if [ -n "$falta" ]; then echo "OMITIDO: $falta"; return 0; fi
  r=$(perl -e "$_RETIRAR_PERL" "$(archivo_ajustes)" "$MERCADO" "$RETIRADOS" 2>/dev/null) || r="OMITIDO: settings-invalido"
  [ -n "$r" ] || r="OMITIDO: settings-invalido"
  case "$r" in
    CAMBIO:*|SIN-CAMBIO) mkdir -p "$datos" 2>/dev/null && : > "$marca" 2>/dev/null ;;
  esac
  echo "$r"
  return 0
}
