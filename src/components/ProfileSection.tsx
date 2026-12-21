import { useState } from 'react';
import { ASSET_URLS } from '../assetsMap';
import { PawIcon } from './PawIcon';

const QUOTES = [
  '我什么时候才会长大呢？',
  '香香软软的小蛋糕出炉啦～要来一块吗？',
  '潜伏在互联网上，似乎是个不错的主意……',
  '人多会害羞，好想把脸埋进自己的大尾巴里……',
  '今天也有好好练歌哦，来听听看野生唱法吧 ♪',
  '把这一程的喜欢，做成可以收藏的礼物。',
];

export function ProfileSection() {
  const [quoteIdx, setQuoteIdx] = useState(0);

  return (
    <section id="profile">
      <div className="hero-grid">
        <div className="standing-stage">
          <img
            className="standing-img"
            src={ASSET_URLS.standing}
            alt="里莎织 Menes 立绘"
          />
          <div className="standing-caption">
            <span className="standing-dot" />
            <span>甜品店打工女仆 · 见习直播员</span>
          </div>
          <a
            className="btn btn-bilibili standing-bili-btn"
            href="https://space.bilibili.com/3707015383747214"
            target="_blank"
            rel="noopener noreferrer"
            title="前往里莎织的哔哩哔哩个人空间"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8.5 4.5 11 7M15.5 4.5 13 7" />
              <rect x="3.5" y="7" width="17" height="12.5" rx="3.5" />
              <path d="M9 12.2v1.8M15 12.2v1.8" />
            </svg>
            <span>Bilibili 个人主页</span>
            <svg className="ext-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </a>
        </div>

        <div className="profile-right">
          <div className="profile-banner">
            <div className="profile-name-block">
              <div className="epithet">蔷薇小狐狸</div>
              <h1>里莎织</h1>
            </div>
            <div className="profile-en-block">
              <div className="profile-en-row">
                <PawIcon size={28} />
                <span className="menes-wordmark">MENES</span>
              </div>
              <div className="profile-sublabel">VTUBER CHARACTER PROFILE</div>
            </div>
          </div>

          <div className="profile-middle">
            <div className="cg-card">
              <div className="cg-frame">
                <img src={ASSET_URLS.bedroom} alt="里莎织 卧床插画" />
              </div>
              <div className="quote-bar">
                <div className="quote-text">
                  <span className="quote-mark">“</span>
                  <span>{QUOTES[quoteIdx]}</span>
                </div>
                <button
                  type="button"
                  className="quote-refresh"
                  title="换一句狐狸语录"
                  onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                    <path d="M21 3v6h-6" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="info-card">
              <div>
                <div className="card-mini-head">
                  <span className="bar" />
                  <span>PROFILE / 基本资料</span>
                </div>
                <div className="profile-list">
                  <div className="profile-row">
                    <span className="profile-label">姓名 / NAME</span>
                    <span className="profile-value">里莎织</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">别名 / ALIAS</span>
                    <span className="profile-value">Menes</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">幼名 / CHILDHOOD</span>
                    <span className="profile-value">狸狸</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">降生于 / ORIGIN</span>
                    <span className="profile-value">狐狸共和国</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">身高 / HEIGHT</span>
                    <span className="profile-value">155 cm</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">MBTI</span>
                    <span className="profile-value">INTP</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">生日 / BIRTHDAY</span>
                    <span className="profile-value">4月12日</span>
                  </div>
                  <div className="profile-row">
                    <span className="profile-label">职业 / JOB</span>
                    <span className="profile-value">
                      甜品店打工女仆
                      <br />
                      见习直播员
                    </span>
                  </div>
                </div>
              </div>
              <div className="profile-likes">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>歌曲 · 看人演戏 · 游戏 · 编写小故事</span>
              </div>
            </div>
          </div>

          <div className="lore-grid">
            <div className="lore-card forest">
              <div className="lore-title">01 FOREST / 森林往事</div>
              <p>
                “我什么时候才会长大呢？”姐姐总是嗖地一下跳到大树上，一睡就是一天，急得 Menes
                直跺脚、哇哇叫。随着森林里一束强光铺满大地，时间好像静止了……随之而来的是死气沉沉的寂静。
              </p>
              <p>
                时间一天天过去，Menes
                终于长大到可以独当一面。她想念姐姐了，于是拜托长老送她去了那个让她日日夜夜在梦中幻想的世界……
              </p>
            </div>
            <div className="lore-card human">
              <div className="lore-title">02 HUMAN WORLD / 人间日常</div>
              <p>
                当一个甜品店服务员似乎还不错呢，好喜欢每天看到那些香香软软的小蛋糕～可是……每天跟人交流的时间也不太多。粉色的圆脑袋灵机一动：潜伏在互联网上，似乎是个不错的主意……
              </p>
              <p>
                喜欢人类世界的各种歌曲，有自己的野生唱法；看人演戏也能看一整天。游戏上，手和脑子各玩各的；人多会害羞，想把脸埋进自己的大尾巴里。略微爱编写些小故事，小小的脑袋装的心事倒是不少……
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
