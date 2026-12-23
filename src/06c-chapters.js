/* =========================================================================
   نظام الفصول — خمسة فصول متتابعة: مبنى، مستشفى، بيت مهجور، مدرسة، الزعيم
   لا يُفتح فصل إلا بعد إتمام الذي قبله، ولكل موقع ختم هولوجرامي وبوابة طاقة
   ========================================================================= */

const CHAPTER_COUNT = 5;

class ChapterSystem {
  constructor() {
    this.sites = (GAME.city && GAME.city.landmarks) || {};
    this.villa = GAME.city ? GAME.city.villa : null;
    this.byChapter = {};
    for (const site of Object.values(this.sites)) this.byChapter[site.chapter] = site;
    this.boss = null;
    this.bossSealed = true;
    this._ending = false;
    this._clearSpawnTimer = 0;
    this._villaHintAt = -99;
    this._siteAnim = 0;
    this._bossSealMat = null;
    this._bossSealField = null;
    this._bossSealBody = null;
    this._bossSealSprite = null;
    this.createVillaSeal();
    for (const site of Object.values(this.sites)) site.setStatus('locked');
    GAME.chapters = this;
  }

  createVillaSeal() {
    if (!this.villa || !this.villa.gate) return;
    const gate = this.villa.gate;
    const mat = new THREE.MeshBasicMaterial({
      map: makeLandmarkSealTexture(),
      color: 0xff3d58,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const field = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 4.4), mat);
    field.position.set(gate.x, 2.25, gate.z);
    field.rotation.y = Math.PI / 2;
    field.renderOrder = 5;
    GAME.scene.add(field);
    this._bossSealMat = mat;
    this._bossSealField = field;

    const body = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(0.32, 2.3, 2.75)),
      position: new CANNON.Vec3(gate.x, 2.3, gate.z)
    });
    GAME.physics.addBody(body);
    this._bossSealBody = body;

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,120,140,1)', 'rgba(255,30,60,0)'),
      color: 0xff3d58,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    }));
    sprite.position.set(gate.x, 8.2, gate.z);
    sprite.scale.set(5.2, 5.2, 1);
    GAME.scene.add(sprite);
    this._bossSealSprite = sprite;

    // رقم الفصل الخامس فوق بوابة الفيلا
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeTextTexture('05', {
        w: 256,
        h: 256,
        size: 168,
        color: '#ffffff',
        glow: '#ff7a5c',
        stroke: '#ff7a5c'
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false
    }));
    marker.position.set(gate.x, 12.4, gate.z);
    marker.scale.set(3.8, 3.8, 1);
    marker.renderOrder = 6;
    GAME.scene.add(marker);
    this._villaMarker = marker;
  }

  openVillaSeal() {
    if (!this._bossSealBody) return;
    GAME.physics.removeBody(this._bossSealBody);
    this._bossSealBody = null;
    this.bossSealed = false;
    if (this._bossSealMat) {
      this._bossSealMat.color.setHex(0x62ffc0);
      this._bossSealMat.opacity = 0.12;
    }
    if (this._bossSealField) this._bossSealField.visible = false;
    if (this._bossSealSprite) {
      this._bossSealSprite.material.color.setHex(0xffb45c);
      this._bossSealSprite.scale.set(7, 7, 1);
    }
    if (this._villaMarker) {
      this._villaMarker.material.color.setHex(0xffd166);
      this._villaMarker.scale.set(4.2, 4.2, 1);
    }
    if (this.villa) this.villa.sealed = false;
  }

  start() {
    state.chapter = 1;
    state.chapterStage = 'travel';
    state.chapterKills = 0;
    state.chaptersDone = 0;
    state.gateUnlocked = false;
    this.boss = null;
    this._ending = false;
    this._clearSpawnTimer = 0;
    for (const site of Object.values(this.sites)) {
      site.setStatus('locked');
      site.interactable.enabled = false;
    }
    const first = this.byChapter[1];
    if (first) first.setStatus('active');
    this.bossSealed = true;
    this.openVillaSealIfDone(false);
    this.showBanner(
      'CHAPTER 01 // MUNICIPAL OFFICE',
      'المبنى الإداري',
      first ? `الموقع: ${first.def.district} — ادخل المبنى وطهّر الموقع` : 'الفصل الأول — ادخل المبنى وطهّر الموقع'
    );
    setTimeout(() => {
      if (state.phase === 'playing') {
        const where = first ? ` في ${first.def.district}` : '';
        const learn = CHAPTER_LEARNING[1];
        toast(`الفصل الأول: ادخل المبنى الإداري${where} — اتبع العمود الضوئي${learn ? `؛ مهارة الختم: ${learn.skill}` : ''}`, 'success');
      }
    }, 2200);
  }

  openVillaSealIfDone(done) {
    if (done) return;
    // أثناء البداية نُغلق بوابة فيلا 13 حتى يكتمل الفصل الرابع
  }

  showBanner(kicker, title, detail) {
    if (GAME.hud && GAME.hud.showChapterBanner) GAME.hud.showChapterBanner(kicker, title, detail);
  }

  currentSite() {
    return this.byChapter[state.chapter] || null;
  }

  currentDef() {
    if (state.chapter >= 5) {
      return {
        chapter: 5,
        name: 'فيلا 13',
        chapterTitle: 'الفصل الخامس — الجلاد',
        accent: '#ff7a5c'
      };
    }
    const site = this.currentSite();
    return site ? site.def : null;
  }

  getObjective() {
    const player = GAME.player ? GAME.player.position : { x: 0, z: 116 };
    const doneCount = clamp(state.chaptersDone || 0, 0, CHAPTER_COUNT);
    const countLabel = `${doneCount} / ${CHAPTER_COUNT}`;
    const lang = typeof uiLang === 'function' ? uiLang() : 'ar';
    const obj = typeof objectiveStrings === 'function' ? objectiveStrings() : null;
    const siteName = (site) => (typeof localizedSiteName === 'function' ? localizedSiteName(site.chapter) : site.name);
    const districtName = (site) => (typeof localizedDistrict === 'function' ? localizedDistrict(site.chapter) : site.def.district);

    if (!state.chapter || state.chapterStage === 'done') {
      return {
        title: obj ? obj.doneTitle : 'اكتملت الفصول الخمسة — المدينة حرة',
        detail: obj ? obj.doneDetail : 'سقط الجلاد وانتهى الليل',
        target: null,
        count: `${CHAPTER_COUNT} / ${CHAPTER_COUNT}`,
        done: true
      };
    }

    if (state.chapter >= 5) {
      if (state.chapterStage === 'boss') {
        const bossAlive = this.boss && !this.boss.dead;
        const target = bossAlive ? this.boss.group.position : (this.villa ? this.villa.trigger : null);
        return {
          title: obj ? obj.bossTitle : 'الفصل الخامس: أسقط الجلاد',
          detail: bossAlive
            ? (obj ? obj.bossChase : 'الجلاد يطاردك داخل فيلا 13 — لا تدعه يمسك بك')
            : (obj ? obj.bossDone : 'الجلاد يسقط… انتهى الليل'),
          target,
          count: countLabel,
          kills: 1,
          goal: 1
        };
      }
      const gate = this.villa && this.villa.gate ? this.villa.gate : null;
      return {
        title: obj ? obj.enterVilla : 'الفصل الخامس: ادخل فيلا 13',
        detail: gate
          ? (obj ? obj.villaDist(Math.round(Math.hypot(gate.x - player.x, gate.z - player.z))) : `الموقع: الحي الجنوبي — بوابة الفيلا على بعد ${Math.round(Math.hypot(gate.x - player.x, gate.z - player.z))} م`)
          : (lang === 'ar' ? 'اتجه إلى فيلا 13 في الحي الجنوبي' : 'Head to Villa 13 in the Southern District'),
        target: gate,
        count: countLabel
      };
    }

    const site = this.currentSite();
    if (!site) {
      return { title: obj ? obj.searchSite : 'ابحث عن موقع الفصل', detail: obj ? obj.lightHint : 'اتبع العمود الضوئي', target: null, count: countLabel };
    }
    const distTo = (v) => (v ? Math.round(Math.hypot(v.x - player.x, v.z - player.z)) : 0);
    const sName = siteName(site);

    if (state.chapterStage === 'clear') {
      const remaining = Math.max(0, site.def.killGoal - (state.chapterKills || 0));
      return {
        title: obj ? obj.clearTitle(state.chapter, sName) : `الفصل ${state.chapter}: طهّر ${site.name}`,
        detail: remaining > 0
          ? (obj ? obj.clearRemaining(remaining, sName) : `بقي ${remaining} من كائنات الظلام داخل الموقع`)
          : (obj ? obj.siteCleared : 'الموقع مُطهّر — فعّل الختم'),
        target: site.roomCenter,
        count: `${Math.min(state.chapterKills || 0, site.def.killGoal)} / ${site.def.killGoal}`,
        kills: state.chapterKills || 0,
        goal: site.def.killGoal
      };
    }

    if (state.chapterStage === 'seal') {
      const learn = CHAPTER_LEARNING[state.chapter];
      return {
        title: obj ? obj.sealTitle(state.chapter, sName) : `الفصل ${state.chapter}: فعّل ختم ${site.name}`,
        detail: obj ? obj.sealDetail(learn ? learn.skill : '', sName) : `اقترب من المنصة واضغط E لتطبيق المهارة${learn ? `: ${learn.skill}` : ''}`,
        target: site.artifact,
        count: countLabel
      };
    }

    return {
      title: lang === 'en' ? `${obj ? obj.chapterWord : 'Chapter'} ${site.chapter}: ${sName}` : site.chapterTitle,
      detail: obj ? obj.travelDetail(sName, districtName(site), distTo(site.entrance)) : `الموقع: ${site.def.district} — ${site.name} على بعد ${distTo(site.entrance)} م، اتبع العمود الضوئي وادخل`,
      target: site.entrance,
      count: countLabel
    };
  }

  update(dt) {
    if (state.phase !== 'playing') return;
    this.animateSites(dt);
    this.animateVillaSeal(dt);

    if (!state.chapter || state.chapterStage === 'done') return;
    const player = GAME.player;
    if (!player) return;

    if (state.chapterStage === 'travel') {
      if (state.chapter <= 4) {
        const site = this.currentSite();
        if (!site) return;
        if (player.position.distanceTo(site.roomCenter) < 8.7) this.beginEncounter(site);
      } else {
        this.updateBossTravel(player);
      }
      return;
    }

    if (state.chapterStage === 'clear') {
      this.updateClear(dt);
      return;
    }

    if (state.chapterStage === 'seal') {
      const site = this.currentSite();
      if (site && !site.interactable.enabled) site.interactable.enabled = true;
      return;
    }

    if (state.chapterStage === 'boss') {
      if (this.boss && this.boss.dead) this.finishBoss();
    }
  }

  animateSites(dt) {
    const t = GAME.time;
    this._siteAnim += dt;
    for (const site of Object.values(this.sites)) {
      if (!site.core) continue;
      const active = site.status === 'active' || site.status === 'seal';
      site.core.rotation.y += dt * (active ? 1.2 : 0.35);
      site.core.rotation.x = Math.sin(t * 0.7 + site.chapter) * 0.18;
      site.core.position.y = 1.42 + Math.sin(t * 1.7 + site.chapter) * 0.05;
      site.ringA.rotation.z += dt * (active ? 1.1 : 0.3);
      site.ringB.rotation.z -= dt * (active ? 0.8 : 0.2);
      site.ringA.position.y = site.core.position.y;
      site.ringB.position.y = site.core.position.y;
      site.coreGlow.position.y = site.core.position.y;
      site.pedestalTrim.rotation.z += dt * 0.25;
      site.haloMat.opacity = (site.status === 'locked' ? 0.32 : 0.7) + Math.sin(t * 2.2 + site.chapter) * 0.16;
      if (site.chapterSprite) {
        site.chapterSprite.position.y = 16.4 + Math.sin(t * 1.1 + site.chapter) * 0.28;
      }
      if (site.sealField.visible) {
        site.sealMat.opacity = 0.38 + Math.sin(t * 3.1 + site.chapter) * 0.14;
      }
    }
  }

  animateVillaSeal(dt) {
    const t = GAME.time;
    if (this._villaMarker) {
      this._villaMarker.position.y = 12.4 + Math.sin(t * 1.2) * 0.3;
      this._villaMarker.material.opacity = 0.82 + Math.sin(t * 2.2) * 0.18;
    }
    if (!this._bossSealField || !this._bossSealField.visible) return;
    this._bossSealMat.opacity = 0.38 + Math.sin(t * 3.7) * 0.16;
    if (this._bossSealSprite) {
      this._bossSealSprite.position.y = 8.2 + Math.sin(t * 1.3) * 0.35;
      this._bossSealSprite.material.opacity = 0.65 + Math.sin(t * 2.5) * 0.2;
    }
    void dt;
  }

  updateBossTravel(player) {
    if (!this.villa) return;
    const gate = this.villa.gate;
    if (gate && player.position.distanceTo(gate) < 10 && GAME.time - this._villaHintAt > 9) {
      this._villaHintAt = GAME.time;
      toast('بوابة فيلا 13 مختومة — عليك إتمام الفصول الأربعة أولاً', 'danger');
    }
    if (this.villa.bossSpawned || this.boss) return;
    if (player.position.distanceTo(this.villa.trigger) < 5.8) this.beginBoss();
  }

  beginEncounter(site) {
    if (state.chapterStage !== 'travel') return;
    state.chapterStage = 'clear';
    state.chapterKills = 0;
    this._clearSpawnTimer = 0;
    site.setStatus('active');
    if (site.innerLight) site.innerLight.visible = true;
    const spawned = this.spawnWave(site, site.def.killGoal);
    if (GAME.audio) GAME.audio.alarm();
    if (GAME.fx) {
      GAME.fx.ring(site.roomCenter.clone().setY(0.2), 0xff465c, 5.2, 0.8);
      GAME.fx.shockwave(site.roomCenter.clone().setY(0.15), 0xff465c, 6);
    }
    this.panicCivilians(site.roomCenter, 55, 9);
    const learn = CHAPTER_LEARNING[site.chapter];
    this.showBanner(`CHAPTER 0${site.chapter} // ${site.def.subSign}`, site.name, `${site.def.district} — طهّر الموقع ثم طبّق مهارة الختم${learn ? `: ${learn.skill}` : ''}`);
    setTimeout(() => {
      if (state.phase === 'playing') toast('سكان الحي يفرّون! طهّر الموقع من كائنات الظلام', 'danger');
    }, 900);
    void spawned;
  }

  spawnWave(site, count) {
    if (!GAME.monsterSystem) return 0;
    let spawned = 0;
    for (let i = 0; i < count; i++) {
      const base = site.spawnPoints[i % site.spawnPoints.length];
      const walkable = GAME.nav ? GAME.nav.nearestWalkableWorld(base.x, base.z) : base;
      const variant = site.chapter === 4 && i === count - 1 ? 'brute' : 'stalker';
      const monster = GAME.monsterSystem.spawn(walkable, variant);
      if (!monster) break;
      monster.chapterId = site.chapter;
      monster.alert(GAME.player ? GAME.player.position : site.roomCenter);
      if (GAME.fx) GAME.fx.ring(monster.group.position, 0xff2f48, 1.5, 0.4);
      spawned++;
    }
    return spawned;
  }

  taggedAlive(chapter) {
    if (!GAME.monsterSystem) return 0;
    let n = 0;
    for (const m of GAME.monsterSystem.list) {
      if (!m.dead && m.chapterId === chapter) n++;
    }
    return n;
  }

  updateClear(dt) {
    const site = this.currentSite();
    if (!site) return;
    const goal = site.def.killGoal;
    const kills = state.chapterKills || 0;
    this._clearSpawnTimer -= dt;
    const alive = this.taggedAlive(site.chapter);
    if (kills + alive < goal && this._clearSpawnTimer <= 0) {
      const missing = Math.min(2, goal - kills - alive);
      this.spawnWave(site, missing);
      this._clearSpawnTimer = 2.2;
    }
    if (kills >= goal) this.enterSeal(site);
  }

  enterSeal(site) {
    if (state.chapterStage !== 'clear') return;
    state.chapterStage = 'seal';
    site.setStatus('seal');
    site.interactable.enabled = true;
    if (GAME.audio) GAME.audio.unlock();
    if (GAME.fx) {
      GAME.fx.ring(site.artifact.clone().setY(0.3), 0xffd166, 3.4, 0.7);
      GAME.fx.shockwave(site.artifact.clone().setY(0.2), 0xffd166, 4);
    }
    const learn = CHAPTER_LEARNING[site.chapter];
    this.showBanner(`CHAPTER 0${site.chapter} // CLEARED`, site.name, `${site.def.district} — اقترب من الختم واضغط E لتطبيق المهارة`);
    toast(`الموقع مُطهّر — فعّل الختم بتطبيق مهارة القصة${learn ? `: ${learn.skill}` : ''}`, 'success');
  }

  trySeal(chapterId) {
    const site = this.byChapter[chapterId];
    if (!site || state.chapterStage !== 'seal' || state.chapter !== chapterId) return false;
    const learn = CHAPTER_LEARNING[chapterId];
    if (learn && !learn.reflectionOnly && GAME.quiz && GAME.quiz.openChapterSeal) {
      return GAME.quiz.openChapterSeal(chapterId, site);
    }
    // احتياطي آمن إن لم تُبنَ واجهة الأسئلة بعد (لا ينبغي أن يحدث في البناء الكامل)
    return this.completeSeal(chapterId);
  }

  completeSeal(chapterId) {
    const site = this.byChapter[chapterId];
    if (!site || state.chapterStage !== 'seal' || state.chapter !== chapterId) return false;
    site.interactable.enabled = false;
    site.setStatus('done');
    state.chapterKills = site.def.killGoal;
    state.chaptersDone = Math.max(state.chaptersDone || 0, chapterId);
    state.points += 260;
    const cs = charactersState[state.activeKey];
    if (cs) cs.armor = Math.min(100, cs.armor + 18);
    playerStats.ammoReserve += 18;
    if (GAME.audio) {
      GAME.audio.unlock();
      setTimeout(() => { if (GAME.audio) GAME.audio.correct(); }, 220);
    }
    if (GAME.fx) {
      GAME.fx.shockwave(site.artifact.clone().setY(0.2), 0x70ffb0, 8);
      GAME.fx.ring(site.roomCenter.clone().setY(0.16), 0x70ffb0, 7, 0.9);
    }
    const learn = CHAPTER_LEARNING[chapterId];
    this.showBanner(`CHAPTER 0${chapterId} // COMPLETE`, site.name, learn ? `اكتمل الفصل — مهارة مكتسبة: ${learn.skill}` : 'اكتمل الفصل — الطريق إلى الموقع التالي مفتوح');
    toast(`اكتمل ${site.chapterTitle} — +260 نقطة، درع +18، ذخيرة +18${learn ? `؛ مهارة: ${learn.skill}` : ''}`, 'success');

    if (chapterId < 4) {
      const next = this.byChapter[chapterId + 1];
      state.chapter = chapterId + 1;
      state.chapterStage = 'travel';
      state.chapterKills = 0;
      if (next) {
        next.setStatus('active');
        const d = Math.round(Math.hypot(next.entrance.x - GAME.player.position.x, next.entrance.z - GAME.player.position.z));
        setTimeout(() => {
          if (state.phase === 'playing') {
            toast(`الفصل ${next.chapter}: اتجه إلى ${next.name} في ${next.def.district} — ${d} م`, 'amber');
            this.showBanner(`CHAPTER 0${next.chapter} // ${next.def.subSign}`, next.name, `الموقع: ${next.def.district} — ادخل الموقع`);
          }
        }, 2600);
      }
    } else {
      // اكتمل الفصل الرابع: افتح بوابة فيلا 13 وابدأ الفصل الخامس
      this.openVillaSeal();
      state.chapter = 5;
      state.chapterStage = 'travel';
      state.chapterKills = 0;
      if (GAME.audio) setTimeout(() => { if (GAME.audio) GAME.audio.gateOpen(); }, 700);
      setTimeout(() => {
        if (state.phase === 'playing') {
          toast('انفتحت بوابة فيلا 13 — الفصل الخامس: الجلاد', 'danger');
          this.showBanner('CHAPTER 05 // VILLA 13', 'الجلاد', 'الموقع: الحي الجنوبي — ادخل فيلا 13 وواجه الزعيم');
        }
      }, 2800);
    }
    return true;
  }

  beginBoss() {
    if (!this.villa || state.chapterStage !== 'travel' || state.chapter !== 5) return;
    if (!GAME.monsterSystem) return;
    state.chapterStage = 'boss';
    state.chapterKills = 0;
    this.villa.bossSpawned = true;
    const boss = GAME.monsterSystem.spawn(this.villa.bossSpawn, 'slasher');
    if (!boss) {
      state.chapterStage = 'travel';
      this.villa.bossSpawned = false;
      return;
    }
    this.boss = boss;
    boss.chapterId = 5;
    boss.alert(GAME.player.position);
    if (GAME.audio) GAME.audio.monsterScream(0, 0.55);
    if (GAME.fx) {
      GAME.fx.ring(this.villa.bossSpawn.clone().setY(0.2), 0xff7a3c, 3.6, 0.8);
      GAME.fx.ring(this.villa.trigger.clone().setY(0.15), 0xff354e, 2.4, 0.6);
      GAME.fx.shockwave(this.villa.trigger.clone().setY(0.15), 0xff354e, 7);
    }
    this.panicCivilians(this.villa.gate || this.villa.trigger, 65, 11);
    this.showBanner('CHAPTER 05 // FINAL', 'الجلاد', 'الموقع: الحي الجنوبي — أسقط زعيم الظلام');
    toast('اقتربت من فيلا 13... الجلاد استيقظ!', 'danger');
  }

  finishBoss() {
    if (this._ending) return;
    this._ending = true;
    state.chapterStage = 'done';
    state.chaptersDone = CHAPTER_COUNT;
    state.chapterKills = 1;
    state.points += 500;
    state.gateUnlocked = true;
    const cs = charactersState[state.activeKey];
    if (cs) cs.armor = Math.min(100, cs.armor + 25);
    playerStats.ammoReserve += 20;
    if (GAME.city) GAME.city.unlockGate();
    if (GAME.audio) {
      GAME.audio.gateOpen();
      setTimeout(() => { if (GAME.audio) GAME.audio.correct(); }, 650);
    }
    if (GAME.fx) {
      const p = GAME.player ? GAME.player.position : this.villa.trigger;
      GAME.fx.shockwave(new THREE.Vector3(p.x, 0.2, p.z), 0x70ffb0, 13);
      GAME.fx.ring(new THREE.Vector3(p.x, 0.16, p.z), 0xffc46b, 10, 1.1);
    }
    this.showBanner('CHAPTER 05 // COMPLETE', 'انتهى الليل', 'اكتملت الفصول الخمسة — المدينة حرة');
    toast('سقط الجلاد — اكتملت الفصول الخمسة!', 'success');
    setTimeout(() => {
      if (state.phase === 'playing') endGame(true);
    }, 3200);
  }

  notifyKill(monster) {
    if (!monster || state.chapterStage !== 'clear') return;
    if (monster.chapterId !== state.chapter) return;
    const site = this.currentSite();
    if (!site) return;
    state.chapterKills = Math.min(site.def.killGoal, (state.chapterKills || 0) + 1);
    if (GAME.hud) toast(`طهّرت ${state.chapterKills} / ${site.def.killGoal} من كائنات ${site.name}`, 'amber');
    if (state.chapterKills >= site.def.killGoal) this.enterSeal(site);
  }

  panicCivilians(position, radius = 48, duration = 8) {
    if (GAME.civilians && GAME.civilians.panicAt) {
      GAME.civilians.panicAt(position, radius, duration);
    }
  }
}
