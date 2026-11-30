'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/context/LanguageContext';
import styles from './LifeStoryModal.module.css';

const profileData = {
  name: 'Hai Duong',
  age: 21,
  badge: 'Creative Tech / Developer',
  location: 'Hà Nội, Việt Nam 📍',
  bio: 'Đam mê lập trình web hiệu năng cao, viết mã sáng tạo và thử nghiệm các mô hình AI Agents kết hợp IoT. Thích cầu lông, bóng đá và khám phá những điều mới lạ!',
  photos: [
    { id: 1, src: '/media/gallery/dating/1785465479480_2075020750654480571_737149659914782538_55964091596b1f9dc842c5c3ff6123f1.jpg', caption: 'Photo 1' },
    { id: 2, src: '/media/gallery/dating/1785465479524_2075020750654480571_737149659914782538_1e66a024babd9f2a91f28a2c141abd60.jpg', caption: 'Photo 2' },
    { id: 3, src: '/media/gallery/dating/1785465479537_2075020750654480571_737149659914782538_3aa292e4f913c1cf20897bd961ed5aa8.jpg', caption: 'Photo 3' },
    { id: 4, src: '/media/gallery/dating/1785465479550_2075020750654480571_737149659914782538_47eee748c4be396699e7f8bb83198aaa.jpg', caption: 'Photo 4' },
    { id: 5, src: '/media/gallery/dating/1785465479560_2075020750654480571_737149659914782538_43aaa9a584d78badd6909899b47e8c06.jpg', caption: 'Photo 5' },
    { id: 6, src: '/media/gallery/dating/1785465479575_2075020750654480571_737149659914782538_361ea3d2f69ab798d142c6bfea34614b.jpg', caption: 'Photo 6' },
    { id: 7, src: '/media/gallery/dating/1785465479590_2075020750654480571_737149659914782538_a8273ba6d05dac0a177c68209ed1e947.jpg', caption: 'Photo 7' },
  ],
  interests: ['Lập trình Web', 'AI & IoT', 'Cầu lông 🏸', 'Bóng đá ⚽', 'Thủy sinh 🐠', 'Cờ vua ♟️'],
  basics: [
    { label: 'Chiều cao', value: '175 cm' },
    { label: 'Học vấn', value: 'Đại học Điện lực' },
    { label: 'Ngôn ngữ', value: 'Tiếng Việt, English B1' },
    { label: 'Tính cách', value: 'Hướng nội tích cực / Sáng tạo' },
  ]
};

export default function LifeStoryModal({ isOpen, onClose }) {
  const { lang, t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [currentPhotoIdx, setCurrentPhotoIdx] = useState(0);
  const [isLiked, setIsLiked] = useState(false);

  // Heart Alert State
  const [showHeartAlert, setShowHeartAlert] = useState(false);
  const [heartContact, setHeartContact] = useState('');
  const [heartMessage, setHeartMessage] = useState('');
  const [isSubmittingHeart, setIsSubmittingHeart] = useState(false);
  const [heartSuccess, setHeartSuccess] = useState(false);

  // Cross Alert State
  const [showCrossAlert, setShowCrossAlert] = useState(false);
  const [crossReason, setCrossReason] = useState('');
  const [crossComment, setCrossComment] = useState('');
  const [isSubmittingCross, setIsSubmittingCross] = useState(false);
  const [crossSuccess, setCrossSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const topCoverPhotos = profileData.photos.slice(0, 3);

  if (!isOpen || !mounted) return null;

  const nextPhoto = (e) => {
    e.stopPropagation();
    setCurrentPhotoIdx((prev) => (prev + 1) % topCoverPhotos.length);
  };

  const prevPhoto = (e) => {
    e.stopPropagation();
    setCurrentPhotoIdx((prev) => (prev - 1 + topCoverPhotos.length) % topCoverPhotos.length);
  };

  // Submit Heart Alert -> Telegram -> Redirect Instagram
  const handleHeartSubmit = async (e) => {
    e.preventDefault();
    if (!heartMessage.trim()) return;

    setIsSubmittingHeart(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: heartContact.trim() ? heartContact.trim() : 'Một người bạn thả tim 💖',
          message: `[DATING STORY - THẢ TIM 💖]\n👤 Liên hệ/Tên: ${heartContact || 'Ẩn danh'}\n💌 Lời nhắn: ${heartMessage}`,
          clientInfo: {
            currentPage: typeof window !== 'undefined' ? window.location.href : '',
            submitTime: new Date().toLocaleString('vi-VN'),
            screenResolution: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '',
          }
        })
      });

      if (response.ok) {
        setIsLiked(true);
        setHeartSuccess(true);
        setTimeout(() => {
          window.location.href = 'https://www.instagram.com/duonggbill/';
        }, 1200);
      } else {
        alert('Có lỗi khi gửi tin nhắn. Đang chuyển sang Instagram của Dương...');
        window.location.href = 'https://www.instagram.com/duonggbill/';
      }
    } catch (err) {
      console.error(err);
      window.location.href = 'https://www.instagram.com/duonggbill/';
    } finally {
      setIsSubmittingHeart(false);
    }
  };

  // Submit Cross Alert -> Telegram -> Close
  const handleCrossSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingCross(true);
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Người dùng lướt qua (Bấm X) 💔',
          message: `[DATING STORY - BẤM X 💔]\n📌 Lý do: ${crossReason || 'Không chọn lý do'}\n📝 Ghi chú: ${crossComment || 'Không có'}`,
          clientInfo: {
            currentPage: typeof window !== 'undefined' ? window.location.href : '',
            submitTime: new Date().toLocaleString('vi-VN'),
            screenResolution: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '',
          }
        })
      });
      setCrossSuccess(true);
      setTimeout(() => {
        setShowCrossAlert(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error(err);
      setShowCrossAlert(false);
      onClose();
    } finally {
      setIsSubmittingCross(false);
    }
  };

  const modalContent = (
    <div className={styles.overlay}>
      <div className={styles.tinderScrollContainer}>
        
        {/* 1. Main Hero Photo Card (Top 3 Photos Only) */}
        <div className={styles.heroPhotoCard}>
          {/* Top Bar Navigation to switch back to Work */}
          <div className={styles.modalTopBar}>
            <button 
              type="button" 
              className={styles.backToWorkBtn} 
              onClick={onClose}
              title={lang === 'vi' ? 'Quay lại xem Portfolio công việc' : 'Back to work portfolio'}
            >
              <span className={styles.backArrow}>←</span>
              <span>{lang === 'vi' ? 'Quay lại công việc' : 'Back to Portfolio'}</span>
            </button>
            <button 
              type="button" 
              className={styles.closeModalBtn} 
              onClick={onClose}
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>

          <img 
            src={topCoverPhotos[currentPhotoIdx]?.src} 
            alt="Profile photo" 
            className={styles.heroImage}
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800';
            }}
          />

          {/* 3 Photo Dots Wrapper */}
          <div className={styles.photoDotsWrapper}>
            {topCoverPhotos.map((_, idx) => (
              <div 
                key={idx} 
                className={`${styles.photoDot} ${idx === currentPhotoIdx ? styles.activeDot : ''}`}
                onClick={(e) => { e.stopPropagation(); setCurrentPhotoIdx(idx); }}
              />
            ))}
          </div>

          {/* Left / Right Click Nav on Photo */}
          <div className={styles.photoNavLeft} onClick={prevPhoto} />
          <div className={styles.photoNavRight} onClick={nextPhoto} />

          {/* Hero Gradient Overlay */}
          <div className={styles.heroGradientOverlay} />
        </div>

        {/* Scroll Down Indicator */}
        <div className={styles.scrollDownHint}>
          <span className={styles.hintArrow}>↓</span> Vuốt xuống để xem chi tiết hồ sơ & album ảnh
        </div>

        {/* 2. Detailed Profile Info Section (Tinder Light UI Sheet) */}
        <div className={styles.tinderDetailSheet}>
          
          {/* Floating Down Button Positioned at Boundary of Image and Sheet */}
          <button className={styles.redDownCircleBtn} onClick={onClose} title="Thu gọn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <polyline points="19 12 12 19 5 12" />
            </svg>
          </button>

          {/* Header Name */}
          <div className={styles.tinderSheetHeader}>
            <div className={styles.nameAgeRow}>
              <h2 className={styles.tinderName}>Hai Duong</h2>
              <span className={styles.tinderAge}>21</span>
              <span className={styles.tinderBlueCheck}>✓</span>
            </div>
          </div>

          {/* Vertical Info Icon List */}
          <div className={styles.tinderInfoList}>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Nam</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <span>175cm</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              <span>Lập trình viên ( Fresher)</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>Sống tại Hà Nội, Việt Nam</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Quê quán: Lào Cai</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v10M18 6H6M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
              </svg>
              <span>Biết nấu ăn</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M4.93 4.93l14.14 14.14" />
              </svg>
              <span>Không hút thuốc</span>
            </div>
            <div className={styles.tinderInfoItem}>
              <svg className={styles.minimalSvgIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6.5 12c.94-2.07 3.06-3.5 5.5-3.5s4.56 1.43 5.5 3.5c-.94 2.07-3.06 3.5-5.5 3.5s-4.56-1.43-5.5-3.5z" />
                <path d="M2 12s3-4 10-4 10 4 10 4-3 4-10 4S2 12 2 12z" />
              </svg>
              <span>Thích nuôi cá</span>
            </div>
          </div>

          {/* Bio Section */}
          <div className={styles.tinderBioSection}>
            <h3 className={styles.tinderBioTitle}>Giới thiệu bản thân</h3>
            <p className={styles.tinderBioText}>
              Xin chào! Mình là Dương — một lập trình viên yêu thích công nghệ, sáng tạo và luôn tìm kiếm sự cân bằng giữa Code & Cuộc sống. Rất vui được kết nối cùng bạn!
            </p>
          </div>

          {/* Additional Photos Stream */}
          <div className={styles.photoStreamGrid}>
            {profileData.photos.map((photo) => (
              <div key={photo.id} className={styles.streamPhotoCard}>
                <img src={photo.src} alt="" className={styles.streamImg} />
              </div>
            ))}
          </div>

        </div>

        {/* Fixed Tinder Floating Action Dock at Bottom */}
        <div className={styles.fixedActionDock}>
          <button 
            className={`${styles.actionBtn} ${styles.btnCross}`} 
            onClick={() => setShowCrossAlert(true)} 
            title="Bấm X (Lướt qua)"
          >
            ✕
          </button>
          <button 
            className={`${styles.actionBtn} ${styles.btnHeart} ${isLiked ? styles.liked : ''}`} 
            onClick={() => setShowHeartAlert(true)}
            title="Thả tim (Thích)"
          >
            ♥
          </button>
        </div>

      </div>

      {/* ALERT MODAL 1: THẢ TIM (HEART) */}
      {showHeartAlert && (
        <div className={styles.dialogOverlay} onClick={() => !isSubmittingHeart && setShowHeartAlert(false)}>
          <div className={styles.dialogBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.dialogBadge}>💖</div>
            <h3 className={styles.dialogTitle}>Gửi lời nhắn đến Dương</h3>
            <p className={styles.dialogSub}>
              Hãy để lại tên hoặc thông tin liên hệ kèm lời nhắn bên dưới nhé!
            </p>

            {heartSuccess ? (
              <div className={styles.successNotice}>
                ✨ Cảm ơn bạn rất nhiều! Tin nhắn đã được gửi tới Telegram của Dương.<br/>
                Đang chuyển hướng sang trang Instagram...
              </div>
            ) : (
              <form onSubmit={handleHeartSubmit} className={styles.dialogForm}>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Tên / Instagram / SĐT của bạn</label>
                  <input
                    type="text"
                    value={heartContact}
                    onChange={(e) => setHeartContact(e.target.value)}
                    placeholder="VD: @duonggbill / 0985xxx"
                    className={styles.textInput}
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Lời nhắn cho Dương *</label>
                  <textarea
                    required
                    value={heartMessage}
                    onChange={(e) => setHeartMessage(e.target.value)}
                    placeholder="Nhập lời nhắn hoặc cảm nghĩ của bạn tại đây..."
                    className={styles.textareaInput}
                  />
                </div>

                <div className={styles.dialogActions}>
                  <button
                    type="button"
                    onClick={() => setShowHeartAlert(false)}
                    className={styles.cancelBtn}
                    disabled={isSubmittingHeart}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isSubmittingHeart || !heartMessage.trim()}
                  >
                    {isSubmittingHeart ? 'Đang gửi...' : 'Gửi & Mở Instagram 🚀'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ALERT MODAL 2: BẤM X (CROSS / DISLIKE) */}
      {showCrossAlert && (
        <div className={styles.dialogOverlay} onClick={() => !isSubmittingCross && setShowCrossAlert(false)}>
          <div className={styles.dialogBox} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.dialogBadge} ${styles.dialogBadgeCross}`}>🥺</div>
            <h3 className={styles.dialogTitle}>Sao bạn lại lướt qua Dương thế?</h3>
            <p className={styles.dialogSub}>
              Cho Dương xin 1 giây lý do để tự hoàn thiện bản thân hơn nhé:
            </p>

            {crossSuccess ? (
              <div className={styles.successNotice}>
                Cảm ơn bạn đã đóng góp ý kiến! Chúc bạn một ngày thật tuyệt vời ✨
              </div>
            ) : (
              <form onSubmit={handleCrossSubmit} className={styles.dialogForm}>
                <div className={styles.presetList}>
                  {[
                    '😅 Chưa đúng gu / phong cách của mình',
                    '🙈 Bấm nhầm nút thôi',
                    '🎒 Chỉ ghé thăm xem thử',
                    '💍 Đã có người yêu / Kết hôn rồi',
                    '✏️ Lý do khác...',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`${styles.presetBtn} ${crossReason === preset ? styles.activePreset : ''}`}
                      onClick={() => setCrossReason(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Ghi chú thêm (Không bắt buộc)</label>
                  <input
                    type="text"
                    value={crossComment}
                    onChange={(e) => setCrossComment(e.target.value)}
                    placeholder="Nhập lý do chi tiết hơn..."
                    className={styles.textInput}
                  />
                </div>

                <div className={styles.dialogActions}>
                  <button
                    type="button"
                    onClick={() => { setShowCrossAlert(false); onClose(); }}
                    className={styles.cancelBtn}
                    disabled={isSubmittingCross}
                  >
                    Bỏ qua
                  </button>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isSubmittingCross}
                  >
                    {isSubmittingCross ? 'Đang gửi...' : 'Gửi phản hồi 💬'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );

  return createPortal(modalContent, document.body);
}
