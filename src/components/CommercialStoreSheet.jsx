import React, { useState } from 'react';
import { X, Check, Copy, ShieldCheck, Store, Gift } from 'lucide-react';
import MetalTokenCanvas from './MetalTokenCanvas';
import { getStoreConfig, saveLead } from '../utils/crystalEngine';
import { playMetalSlam, playGlassTap } from '../utils/soundFx';

// =========================================================================
// B2B2C Commercial Reservation Sheet:
// 1. D2C 个人 6 枚黑金金属符牌派对礼盒 (¥298)
// 2. B2B 清吧/桌游店/剧本杀驻场控场套装 (¥999，含 18 枚重工金属牌 + 门店专属剧本库)
// =========================================================================

const PACKAGES = [
  {
    id: 'party_box',
    badge: 'D2C 聚会神器',
    name: '「借运局」6 枚重工黑金符牌派对盒',
    price: 298,
    orig: 398,
    desc: '6 枚 45mm 哑光黑金锌合金厚重符牌（每枚内置 NTAG215 NFC + 背面激光微雕二维码）+ 暗红绒布收纳匣 + 永久解锁「偷运修罗场 / 暧昧审判庭」双模式。一个人买一套，带去任何酒局都能控全场！',
  },
  {
    id: 'bar_b2b',
    badge: 'B2B 门店引流套装',
    name: '清吧 / 桌游店 / 民宿「3桌控场套装」',
    price: 999,
    orig: 1599,
    desc: '18 枚重工防摔黑金符牌（3 桌同开）+ 门店专属桌牌立架 + 品牌定制入场界面 + 3 个月热门新剧本更新 + 爆款短视频拍摄脚本文档，帮门店自然提升翻台与客单酒水消耗！',
  },
];

export default function CommercialStoreSheet({ onClose, onLeadSaved }) {
  const [pkgId, setPkgId] = useState('party_box');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const storeCfg = getStoreConfig();
  const activePkg = PACKAGES.find((p) => p.id === pkgId) || PACKAGES[0];

  const handleSubmit = () => {
    playMetalSlam();
    saveLead({
      type: pkgId,
      summary: activePkg.name,
      price: activePkg.price,
      wristSummary: note.trim() || (pkgId === 'bar_b2b' ? '清吧/门店合作咨询' : '个人派对盒预定'),
      customName: activePkg.badge,
      contact: contact.trim() || '意向预定',
    });
    setDone(true);
    onLeadSaved?.(pkgId, activePkg.price);
  };

  return (
    <div className="club-backdrop" onClick={onClose}>
      <div className="club-sheet club-sheet-tall" onClick={(e) => e.stopPropagation()}>
        <div className="club-sheet-head">
          <span>把「借运局」黑金金属符牌带到真实酒桌</span>
          <button type="button" className="club-x" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="store-token-hero">
          <MetalTokenCanvas size={154} label="借 运" sub="HEAVY ALLOY · NFC" />
          <div className="sth-copy">
            <strong>45mm 沉重锌合金 · 拍桌“哐当”响</strong>
            <span>手机顶部轻碰金属符牌 3 秒进房，背面激光微雕二维码 100% 兜底兼容所有机型。</span>
          </div>
        </div>

        <div className="pkg-switch">
          {PACKAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pkg-card ${pkgId === p.id ? 'pkg-on' : ''}`}
              onClick={() => {
                playGlassTap(1040);
                setPkgId(p.id);
              }}
            >
              <div className="pkg-top">
                <span className="pkg-badge">
                  {p.id === 'bar_b2b' ? <Store size={11} /> : <Gift size={11} />} {p.badge}
                </span>
                <b>¥{p.price}</b>
              </div>
              <strong>{p.name}</strong>
              <p>{p.desc}</p>
            </button>
          ))}
        </div>

        <div className="store-spec-strip">
          <ShieldCheck size={14} />
          <span>单套支持 4–8 人同时扫码/碰一碰进房，无需下载任何 App，微信/浏览器直连。</span>
        </div>

        {done ? (
          <div className="store-done-box">
            <strong>✦ 首发批次预定已登记！</strong>
            <p>
              添加主理人微信 <b>{storeCfg.wechatId}</b>，发送「<b>{activePkg.badge}</b>」获取重工金属符牌实拍视频与首批发货排期。
            </p>
            <button
              type="button"
              className="club-gold-btn"
              onClick={() => {
                navigator.clipboard?.writeText(storeCfg.wechatId);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? '已复制微信号' : `复制主理人微信：${storeCfg.wechatId}`}
            </button>
          </div>
        ) : (
          <div className="store-form">
            <input
              type="text"
              className="club-input"
              placeholder={pkgId === 'bar_b2b' ? '你的城市与门店名称（选填）' : '预计使用场景（如：朋友生日局/团建，选填）'}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <input
              type="text"
              className="club-input"
              placeholder="留微信号 / 手机号（锁首发名额 & 索取实拍视频）"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
            <button type="button" className="club-gold-btn" onClick={handleSubmit}>
              锁定「{activePkg.badge}」· ¥{activePkg.price}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
