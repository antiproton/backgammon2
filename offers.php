<?php if (!isset($config)) {http_response_code(404);exit;} ?>
                <button type="button" id="make-offer" disabled aria-haspopup="dialog"><span lang="de">Online-Spielangebot machen</span><span lang="en">Create online game offer</span></button>
                <span id="offer-status" role="status" hidden></span>
                <a href="online.php" id="resume-online" hidden><span lang="de">Online-Partie öffnen</span><span lang="en">Resume online game</span></a>
                <dialog id="offer-dialog" aria-labelledby="offer-title">
                    <form id="offer-form">
                        <small><span lang="de">Mensch vs. Mensch</span><span lang="en">Human vs. Human</span></small>
                        <h2 id="offer-title"><span lang="de">Spielangebot machen</span><span lang="en">Create game offer</span></h2>
                        <label for="offer-target"><span lang="de">Spielmodus</span><span lang="en">Game type</span></label>
                        <select id="offer-target" autofocus required></select>
                        <label for="offer-name"><span lang="de">Dein Name (optional)</span><span lang="en">Your name (optional)</span></label>
                        <input id="offer-name" type="text" maxlength="24" autocomplete="off" aria-describedby="offer-name-info">
                        <small id="offer-name-info"><span lang="de">Im Angebot öffentlich sichtbar · max. 24 Zeichen</span><span lang="en">Public on your offer · up to 24 characters</span></small>
                        <p id="offer-info"></p>
                        <p id="offer-error" role="alert"></p>
                        <div class="offer-actions">
                            <button type="button" id="cancel-offer"><span lang="de">Abbrechen</span><span lang="en">Cancel</span></button>
                            <button type="submit" id="publish-offer"><span lang="de">Spiel anbieten</span><span lang="en">Publish offer</span></button>
                        </div>
                    </form>
                </dialog>
                <dialog id="incoming-offers" aria-labelledby="incoming-title">
                    <small><span lang="de">Mensch vs. Mensch</span><span lang="en">Human vs. Human</span></small>
                    <h2 id="incoming-title"><span lang="de">Offene Spielangebote</span><span lang="en">Open game offers</span></h2>
                    <label for="join-name"><span lang="de">Dein Name (optional)</span><span lang="en">Your name (optional)</span></label>
                    <input id="join-name" type="text" maxlength="24" autocomplete="off" aria-describedby="join-name-info">
                    <small id="join-name-info"><span lang="de">Für dein Gegenüber sichtbar · max. 24 Zeichen</span><span lang="en">Visible to your opponent · up to 24 characters</span></small>
                    <div id="offer-list"></div>
                    <form method="dialog" class="offer-actions">
                        <button type="submit" autofocus><span lang="de">Schließen</span><span lang="en">Close</span></button>
                    </form>
                </dialog>
                <div id="online-counts">
                    <span><span lang="de">Spieler online</span><span lang="en">Players online</span> <b id="online-users">–</b></span>
                    <span><span lang="de">Aktive Partien</span><span lang="en">Active games</span> <b id="online-active">–</b></span>
                    <div class="offer-picker">
                        <button type="button" id="open-offers" aria-controls="incoming-offers" aria-haspopup="dialog" disabled><span lang="de">Wartende Spieler</span><span lang="en">Waiting players</span> <b id="online-waiting">–</b> <span id="offer-action"></span></button>
                    </div>
                </div>
                <script data-lobby="<?= htmlspecialchars(json_encode($config['online_lobby']),ENT_QUOTES,'UTF-8') ?>" src="online/presence.js?v=4041" defer></script>
