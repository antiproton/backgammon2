<?php
if (!isset($config)) {http_response_code(404);exit;}
// Opening position, seen from the white side.
?>
<svg class="board-art" viewBox="0 0 640 420" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="frame" x2=".8" y2="1"><stop stop-color="#f6c081"/><stop offset=".18" stop-color="#a44f28"/><stop offset=".52" stop-color="#652913"/><stop offset=".8" stop-color="#cb7843"/><stop offset="1" stop-color="#6f301c"/></linearGradient>
<linearGradient id="maple" x1="0" x2=".2" y2="1"><stop stop-color="#dc995f"/><stop offset=".4" stop-color="#ffdaa0"/><stop offset="1" stop-color="#eeb578"/></linearGradient>
<linearGradient id="gold"><stop stop-color="#b67733"/><stop offset=".5" stop-color="#ffec94"/><stop offset="1" stop-color="#ae6730"/></linearGradient>
<pattern id="grain" width="57" height="340" patternUnits="userSpaceOnUse"><path d="M7 0Q-3 167 7 340M12 0Q3 167 12 340M30 0Q42 167 30 340M49 0Q57 167 49 340" fill="none" stroke="#812900" opacity=".1" stroke-width="1.5"/></pattern>
<?php foreach(['w'=>['#ffffff','#fff5d6','#ccad85','#976d47'],'b'=>['#656066','#302c31','#18161c','#0c0a10']] as $id=>$colors): ?>
<radialGradient id="<?= $id ?>" cx=".32" cy=".2" r=".82"><stop stop-color="<?= $colors[0] ?>"/><stop offset=".54" stop-color="<?= $colors[1] ?>"/><stop offset="1" stop-color="<?= $colors[2] ?>"/></radialGradient>
<g id="disc<?= $id ?>">
<ellipse cy="7" rx="20" ry="17" fill="#260e07" opacity=".36"/>
<ellipse cy="4" rx="19" ry="16.5" fill="<?= $colors[3] ?>"/>
<ellipse rx="19" ry="16.5" fill="url(#<?= $id ?>)" stroke="<?= $colors[1] ?>"/>
<ellipse rx="14.6" ry="12.4" fill="none" stroke="<?= $colors[2] ?>" opacity=".66"/>
<path d="M-14 -5Q-4 -16 10 -9" fill="none" stroke="#fff" opacity=".38"/>
</g>
<?php endforeach; ?>
</defs>
<g transform="translate(24 15)">
<rect y="15" width="592" height="388" rx="13" fill="#4a2017" stroke="#30160c" stroke-width="4"/>
<rect y="7" width="592" height="390" rx="12" fill="#864225"/>
<rect width="592" height="390" rx="10" fill="url(#frame)" stroke="#ffcc82" stroke-width="2"/>
<rect x="7" y="7" width="578" height="376" rx="6" fill="none" stroke="#f5b272" stroke-width="1.5"/>
<?php foreach([22,318] as $base): ?>
<rect x="<?= $base-4 ?>" y="17" width="260" height="356" rx="3" fill="#542515"/>
<rect x="<?= $base ?>" y="23" width="252" height="345" fill="url(#maple)"/>
<?php for($i=0;$i<6;$i++): foreach([0,1] as $side): ?>
<path transform="translate(<?= $base+42*$i ?> <?= $side?368:23 ?>) scale(1 <?= $side?-1:1 ?>)" d="M0 0H42L21 142Z" fill="<?= ($side+$i)%2?'#ffebbb':'#a64125' ?>"/>
<?php endforeach; endfor; ?>
<rect x="<?= $base ?>" y="23" width="252" height="345" fill="url(#grain)"/>
<?php endforeach; ?>
<path d="M296 0V390" stroke="#46190f" stroke-width="3"/>
<?php foreach([55,314] as $y): ?>
<rect x="280" y="<?= $y ?>" width="32" height="19" rx="2" fill="url(#gold)" stroke="#6b3414"/>
<path d="M296 <?= $y ?>v19" stroke="#7d451b" stroke-width="2"/>
<?php endforeach; ?>
<?php foreach([[0,5,'b'],[4,3,'w'],[6,5,'w'],[11,2,'b']] as [$col,$n,$color]):
for($j=0;$j<$n;$j++): $x=43+42*$col+($col>=6?44:0); ?>
<use href="#disc<?= $color ?>" x="<?= $x ?>" y="<?= 40+$j*34 ?>"/>
<use href="#disc<?= $color==='w'?'b':'w' ?>" x="<?= $x ?>" y="<?= 347-$j*34 ?>"/>
<?php endfor; endforeach; ?>
<?php foreach([[417,181,-13,5],[478,205,15,3]] as [$x,$y,$r,$v]): ?>
<g transform="translate(<?= $x ?> <?= $y ?>) rotate(<?= $r ?>)">
<rect x="-23" y="-14" width="50" height="47" rx="9" fill="#563315" opacity=".32"/>
<rect x="-25" y="-16" width="50" height="45" rx="9" fill="#bf925d"/>
<rect x="-25" y="-22" width="50" height="45" rx="9" fill="#fff5d8" stroke="#ffe8be"/>
<?php foreach(array_slice([[-13,-11],[0,0],[13,11],[13,-11],[-13,11]],0,$v) as [$dx,$dy]): ?>
<circle cx="<?= $dx ?>" cy="<?= $dy ?>" r="4.25" fill="#382019"/>
<?php endforeach; ?></g>
<?php endforeach; ?>
</g></svg>