import { ASSET_URLS } from '../assetsMap';

export function GiftsSection() {
  return (
    <section id="gifts">
      <div className="section-head">
        <div className="section-title-group">
          <span className="section-kicker">GIFT COLLECTION · 当月限定</span>
          <h2 className="section-title">
            <span className="title-bar" />
            航海回馈
          </h2>
        </div>
        <div className="section-actions">
          <span className="tag-pill tag-special" style={{ padding: '6px 16px', fontSize: 13 }}>
            蔷薇小狐狸 · 里莎织
          </span>
        </div>
      </div>

      <div className="gifts-layout">
        <div className="gifts-showcase">
          <div className="gifts-showcase-kicker">GIFT COLLECTION</div>
          <div className="gifts-items">
            <div className="gift-visual-item">
              <div className="gift-art-circle">
                <img src={ASSET_URLS.badge} alt="当月舰长礼物 吧唧" />
              </div>
              <span className="gift-pill p1">当月舰长礼物 · 吧唧</span>
              <span className="gift-desc">吧唧 + 点歌月卡</span>
            </div>
            <div className="gift-visual-item">
              <div className="gift-art-polaroid">
                <img src={ASSET_URLS.bedroom} alt="二十舰追加 色纸" />
              </div>
              <span className="gift-pill p2">二十舰追加 · 色纸</span>
              <span className="gift-desc">卧床插画 · 方形色纸</span>
            </div>
            <div className="gift-visual-item">
              <div className="gift-art-keychain">
                <img src={ASSET_URLS.chibi} alt="三十舰长追加 亚克力钥匙扣" />
              </div>
              <span className="gift-pill p3">三十舰长追加 · 亚克力钥匙扣</span>
              <span className="gift-desc">透明亚克力 · 金属挂环</span>
            </div>
          </div>
          <div className="gifts-quote">把这一程的喜欢，做成可以收藏的礼物</div>
        </div>

        <div className="gifts-checklist">
          <div className="gifts-checklist-head">
            <span>航海礼物清单</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#BA7D90"
              strokeWidth="2"
            >
              <polyline points="20 12 20 22 4 22 4 12" />
              <rect x="2" y="7" width="20" height="5" />
              <line x1="12" y1="22" x2="12" y2="7" />
              <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
              <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
            </svg>
          </div>

          <div className="gift-tier tier-rose">
            <span className="tier-num n1">01</span>
            <div className="tier-info">
              <h4>当月舰长礼物</h4>
              <p>吧唧 + 点歌月卡</p>
            </div>
          </div>

          <div className="gift-tier">
            <span className="tier-num n2">02</span>
            <div className="tier-info">
              <h4>二十舰追加</h4>
              <p>色纸（卧床插画 · 方形色纸）</p>
            </div>
          </div>

          <div className="gift-tier">
            <span className="tier-num n3">03</span>
            <div className="tier-info">
              <h4>三十舰长追加</h4>
              <p>亚克力钥匙扣（透明亚克力 · 金属挂环）</p>
            </div>
          </div>

          <div className="gift-tier tier-mint">
            <span className="tier-num n4">04</span>
            <div className="tier-info">
              <h4>提督礼</h4>
              <p>
                舰长礼 ALL IN
                <br />+ 定制投稿
                <br />+ 神秘礼物
              </p>
            </div>
          </div>

          <div className="gifts-thanks">感谢每一次停靠与同行</div>
        </div>
      </div>
    </section>
  );
}
