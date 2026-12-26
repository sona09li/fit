import { useEffect, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { Check, Download, Heart, ImagePlus, RotateCcw, Sparkles, Trash2, Upload, WandSparkles } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { compressImage } from '../utils/storage.js';

const garmentCategories = ['Saree', 'Kurti', 'Salwar Suit', 'Lehenga', 'Dupatta', 'Jeans', 'Tops', 'Dresses', 'Shirts', 'Skirts', 'Jackets', 'Western Wear', 'Indo-Western'];
const categoryMap = { Sarees: 'Saree', Kurtis: 'Kurti', Lehengas: 'Lehenga', 'T-shirts': 'Tops', Tops: 'Tops', Shirts: 'Shirts', Jeans: 'Jeans', Skirts: 'Skirts', Dresses: 'Dresses', Jackets: 'Jackets', Dupattas: 'Dupatta' };
const acceptedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const statusCopy = {
  starting: 'Analysing your outfit…',
  in_queue: 'Preparing virtual fitting…',
  processing: 'Generating your new look…',
  completed: 'Your outfit is ready!',
};

function createCroppedFile(imageUrl, area) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = area.width;
      canvas.height = area.height;
      const context = canvas.getContext('2d');
      if (!context) return reject(new Error('Could not prepare your cropped photo.'));
      context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error('Could not export the cropped photo.'));
        resolve(new File([blob], 'fitcheck-person.jpg', { type: 'image/jpeg' }));
      }, 'image/jpeg', 0.9);
    };
    image.onerror = () => reject(new Error('Could not open this photo.'));
    image.src = imageUrl;
  });
}

function fileFromDataUrl(dataUrl, name) {
  return fetch(dataUrl).then((response) => response.blob()).then((blob) => new File([blob], name, { type: blob.type || 'image/webp' }));
}

export default function VirtualTryOn() {
  const { data, saveOutfit, removeOutfit, toggleOutfitFavourite } = useApp();
  const { session } = useAuth();
  const personInput = useRef(null);
  const garmentInput = useRef(null);
  const [service, setService] = useState({ checking: true, configured: false, error: '' });
  const [personSource, setPersonSource] = useState('');
  const [personFile, setPersonFile] = useState(null);
  const [personPreview, setPersonPreview] = useState('');
  const [cropOpen, setCropOpen] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropArea, setCropArea] = useState(null);
  const [garmentFile, setGarmentFile] = useState(null);
  const [garmentPreview, setGarmentPreview] = useState('');
  const [selectedGarmentId, setSelectedGarmentId] = useState('');
  const [garmentCategory, setGarmentCategory] = useState('');
  const [consent, setConsent] = useState(false);
  const [jobId, setJobId] = useState('');
  const [jobStatus, setJobStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState('');
  const [error, setError] = useState('');
  const [savedOutfitId, setSavedOutfitId] = useState('');
  const [fullSizeOpen, setFullSizeOpen] = useState(false);

  useEffect(() => {
    fetch('/api/virtual-tryon/config')
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Try-on service is unavailable.');
        setService({ checking: false, configured: body.configured, error: '' });
      })
      .catch(() => setService({ checking: false, configured: false, error: 'The FitCheck API server is not running. Start the app with npm run dev.' }));
  }, []);

  useEffect(() => {
    if (!jobId || !session?.access_token) return undefined;
    let active = true;
    let timer;
    async function poll() {
      try {
        const response = await fetch(`/api/virtual-tryon/${encodeURIComponent(jobId)}`, { headers: { Authorization: `Bearer ${session.access_token}` } });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Could not check the try-on status.');
        if (!active) return;
        setJobStatus(body.status);
        if (body.status === 'completed') {
          if (typeof body.result !== 'string' || !body.result.startsWith('data:image/')) throw new Error('The provider did not return a valid generated image.');
          setGeneratedImage(body.result);
          return;
        }
        if (body.status === 'failed') {
          setError(body.error || 'The provider could not complete this try-on.');
          return;
        }
        timer = window.setTimeout(poll, 1800);
      } catch (issue) {
        if (active) { setError(issue.message || 'The try-on status request failed.'); setJobStatus('failed'); }
      }
    }
    poll();
    return () => { active = false; window.clearTimeout(timer); };
  }, [jobId, session?.access_token]);

  useEffect(() => () => {
    if (personSource) URL.revokeObjectURL(personSource);
  }, [personSource]);

  useEffect(() => () => {
    if (personPreview) URL.revokeObjectURL(personPreview);
  }, [personPreview]);

  useEffect(() => () => {
    if (garmentPreview.startsWith('blob:')) URL.revokeObjectURL(garmentPreview);
  }, [garmentPreview]);

  function choosePerson(file) {
    setError('');
    if (!file) return;
    if (!acceptedTypes.has(file.type)) return setError('Choose a JPG, PNG or WEBP full-body photo.');
    if (file.size > 10 * 1024 * 1024) return setError('Keep each photo under 10 MB.');
    if (personInput.current) personInput.current.value = '';
    clearCurrentResult();
    setPersonFile(null);
    setPersonPreview('');
    setPersonSource(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCropOpen(true);
  }

  async function saveCrop() {
    if (!personSource || !cropArea) return setError('Adjust the crop before saving your photo.');
    try {
      const cropped = await createCroppedFile(personSource, cropArea);
      if (cropped.size > 10 * 1024 * 1024) throw new Error('The cropped image is too large. Crop a smaller area.');
      clearCurrentResult();
      setPersonFile(cropped);
      setPersonPreview(URL.createObjectURL(cropped));
      setCropOpen(false);
      setConsent(false);
    } catch (issue) { setError(issue.message || 'Could not crop that photo.'); }
  }

  function clearCurrentResult({ removeSaved = false } = {}) {
    if (removeSaved && savedOutfitId) removeOutfit(savedOutfitId);
    if (jobId && session?.access_token) fetch(`/api/virtual-tryon/${encodeURIComponent(jobId)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${session.access_token}` } }).catch(() => {});
    setJobId(''); setJobStatus(''); setGeneratedImage(''); setSavedOutfitId(''); setError('');
  }

  function removePersonPhoto() {
    clearCurrentResult();
    setPersonFile(null); setPersonPreview(''); setPersonSource(''); setCropOpen(false); setConsent(false);
    if (personInput.current) personInput.current.value = '';
  }

  function cancelCrop() {
    setCropOpen(false);
    if (!personFile) {
      setPersonSource('');
      if (personInput.current) personInput.current.value = '';
    }
  }

  function chooseGarment(file) {
    setError('');
    if (!file) return;
    if (!acceptedTypes.has(file.type)) return setError('Choose a JPG, PNG or WEBP garment photo.');
    if (file.size > 10 * 1024 * 1024) return setError('Keep each photo under 10 MB.');
    if (garmentInput.current) garmentInput.current.value = '';
    clearCurrentResult();
    setGarmentFile(file);
    setGarmentPreview(URL.createObjectURL(file));
    setSelectedGarmentId('');
    setConsent(false);
    setGeneratedImage('');
    setSavedOutfitId('');
  }

  async function chooseWardrobeGarment(item) {
    setError('');
    try {
      const file = await fileFromDataUrl(item.image, `${item.name || 'wardrobe-piece'}.webp`);
      if (file.size > 10 * 1024 * 1024) throw new Error('This wardrobe image is over 10 MB. Re-upload a smaller image in your wardrobe.');
      clearCurrentResult();
      setGarmentFile(file);
      setGarmentPreview(item.image);
      setSelectedGarmentId(item.id);
      setGarmentCategory(categoryMap[item.category] || 'Western Wear');
      setConsent(false);
      setGeneratedImage('');
      setSavedOutfitId('');
    } catch (issue) { setError(issue.message || 'Could not open this wardrobe image.'); }
  }

  async function tryThisOutfit(event) {
    event.preventDefault();
    setError('');
    if (!service.configured) return setError('Virtual try-on is not activated. Add FASHN_API_KEY to the backend .env file.');
    if (!personFile || !garmentFile) return setError('Upload both your photo and a separate garment photo.');
    if (!garmentCategory) return setError('Choose the garment category before trying it on.');
    if (!consent) return setError('Please consent to send these two photos to FASHN for processing.');
    if (!session?.access_token) return setError('Your session expired. Sign in again to continue.');

    setUploading(true); setJobStatus(''); setGeneratedImage(''); setSavedOutfitId('');
    const formData = new FormData();
    formData.append('personImage', personFile, personFile.name);
    formData.append('garmentImage', garmentFile, garmentFile.name);
    formData.append('garmentCategory', garmentCategory);
    formData.append('consent', 'true');
    try {
      const response = await fetch('/api/virtual-tryon', { method: 'POST', headers: { Authorization: `Bearer ${session.access_token}` }, body: formData });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'The try-on request could not be submitted.');
      setJobId(body.jobId);
      setJobStatus(body.status);
    } catch (issue) { setError(issue.message || 'The try-on API could not be reached.'); }
    finally { setUploading(false); }
  }

  function deleteResult() {
    clearCurrentResult({ removeSaved: true });
  }

  async function saveGeneratedLook(favourite) {
    if (!generatedImage) return;
    setError('');
    try {
      const sourceBlob = await fetch(generatedImage).then((response) => response.blob());
      const sourceFile = new File([sourceBlob], 'fitcheck-try-on.jpg', { type: sourceBlob.type || 'image/jpeg' });
      const savedImage = await compressImage(sourceFile, 1200);
      if (savedOutfitId) {
        const saved = data.outfits.find((outfit) => outfit.id === savedOutfitId);
        if (saved && saved.favourite !== favourite) toggleOutfitFavourite(savedOutfitId);
        return;
      }
      const id = saveOutfit({ name: `${garmentCategory} try-on`, description: 'AI-generated virtual try-on. Generated output saved by you.', items: [], images: [savedImage], occasion: 'Virtual try-on', colours: [], favourite, collectionIds: [] });
      setSavedOutfitId(id);
    } catch (issue) { setError(issue.message || 'Could not save this generated image. Check your available local storage.'); }
  }

  const processing = uploading || ['starting', 'in_queue', 'processing'].includes(jobStatus);
  const progressMessage = uploading ? 'Uploading photographs…' : statusCopy[jobStatus] || '';
  return <div className="tryon-page real-tryon-page">
    <div className="page-title-row"><div><span className="eyebrow">THE AI DRESSING ROOM</span><h1>Virtual try-on<span className="title-dot">.</span></h1><p>Two separate photos in. A new AI-generated look out.</p></div><div className="studio-mark"><Sparkles size={14} /> FASHN TRY-ON MAX</div></div>
    {!service.configured && <div className="tryon-service-notice" role="status"><Sparkles size={17} /><div><strong>{service.checking ? 'Checking AI service…' : 'AI virtual try-on is not activated'}</strong><p>{service.checking ? 'Checking the backend and provider configuration.' : service.error || 'The FASHN API key is missing on the backend. No images will be uploaded and no result will be simulated.'}</p></div></div>}
    <form className="tryon-workflow" onSubmit={tryThisOutfit}>
      <section className="tryon-upload-panel"><div className="tryon-panel-heading"><span className="tryon-step-index">01</span><div><h2>Upload Your Photo</h2><p>Use a clear full-body photo, facing forward where possible.</p></div></div>
        {personPreview ? <div className="tryon-photo-preview"><img src={personPreview} alt="Your cropped person photo" /><div className="tryon-photo-actions"><button type="button" className="button button-outline" disabled={processing} onClick={() => personSource && setCropOpen(true)}>Crop again</button><button type="button" className="button button-quiet" disabled={processing} onClick={() => personInput.current?.click()}><Upload size={14} /> Replace</button><button type="button" className="icon-button" disabled={processing} onClick={removePersonPhoto} aria-label="Remove your photo"><Trash2 size={16} /></button></div></div> : <button type="button" className="tryon-dropzone" disabled={processing} onClick={() => personInput.current?.click()}><ImagePlus size={24} /><strong>Choose your full-body photo</strong><span>JPG, PNG or WEBP · maximum 10 MB</span><input ref={personInput} hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={processing} onChange={(event) => choosePerson(event.target.files?.[0])} /></button>}
      </section>
      <section className="tryon-upload-panel"><div className="tryon-panel-heading"><span className="tryon-step-index">02</span><div><h2>Choose Your Outfit</h2><p>Upload a garment photo or choose a piece from your wardrobe.</p></div></div>
        {garmentPreview ? <div className="tryon-garment-preview"><img src={garmentPreview} alt="Selected garment" /><div><span className="eyebrow">SELECTED GARMENT</span><strong>{data.clothes.find((item) => item.id === selectedGarmentId)?.name || garmentFile?.name}</strong><button type="button" className="text-link" disabled={processing} onClick={() => { clearCurrentResult(); setGarmentFile(null); setGarmentPreview(''); setSelectedGarmentId(''); setConsent(false); if (garmentInput.current) garmentInput.current.value = ''; }}>Remove garment</button></div></div> : <button type="button" className="tryon-dropzone garment-dropzone" disabled={processing} onClick={() => garmentInput.current?.click()}><Upload size={22} /><strong>Upload a separate garment photo</strong><span>Flat-lay, product or on-model image · JPG, PNG or WEBP</span><input ref={garmentInput} hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={processing} onChange={(event) => chooseGarment(event.target.files?.[0])} /></button>}
        <label className="garment-category-field">Garment category<select disabled={processing} value={garmentCategory} onChange={(event) => setGarmentCategory(event.target.value)}><option value="">Choose a category</option>{garmentCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
        {data.clothes.length > 0 && <div className="wardrobe-garment-picker"><span className="eyebrow">OR PICK FROM YOUR WARDROBE</span><div>{data.clothes.slice(0, 8).map((item) => <button type="button" key={item.id} className={selectedGarmentId === item.id ? 'wardrobe-garment selected' : 'wardrobe-garment'} onClick={() => chooseWardrobeGarment(item)} title={`${item.name} · ${item.category}`}><img src={item.image} alt={item.name} /><span>{item.name}</span></button>)}</div></div>}
      </section>
      <section className="tryon-consent-panel"><label><input type="checkbox" checked={consent} disabled={processing} onChange={(event) => setConsent(event.target.checked)} /><span>I consent to send these two photos to FASHN AI to generate my virtual try-on.</span></label><p>FitCheck keeps uploaded source files in memory only and does not save them to your wardrobe. FASHN receives the images as base64; its policy says temporary input copies are removed after processing (with a one-day cleanup backstop), base64 outputs remain available for up to 60 minutes, and request metadata is retained without an automatic deletion endpoint. Customer content is not used for training unless separately opted in.</p></section>
      {error && <p className="form-error tryon-error" role="alert">{error}</p>}
      <div className="tryon-action-row"><button className="button button-wine tryon-generate" type="submit" disabled={!service.configured || !personFile || !garmentFile || !garmentCategory || !consent || processing}><WandSparkles size={16} /> TRY THIS OUTFIT</button>{processing && <div className="tryon-progress" role="status"><span className="tryon-spinner" /><span>{progressMessage}</span></div>}{jobStatus === 'completed' && <span className="tryon-complete"><Check size={15} /> Your outfit is ready!</span>}</div>
    </form>
    {generatedImage && <section className="tryon-results"><div className="section-heading"><div><span className="eyebrow">FASHN TRY-ON MAX · AI-GENERATED RESULT</span><h2>Your new look</h2></div><button className="button button-quiet" onClick={deleteResult}><Trash2 size={15} /> Delete result</button></div><div className="tryon-comparison"><article><span>BEFORE · YOU</span><button type="button" onClick={() => setFullSizeOpen(true)}><img src={personPreview} alt="Original uploaded person photo" /></button></article><article><span>SELECTED OUTFIT · {garmentCategory.toUpperCase()}</span><button type="button" onClick={() => setFullSizeOpen(true)}><img src={garmentPreview} alt="Selected garment photo" /></button></article><article className="tryon-after"><span>AFTER · AI-GENERATED</span><button type="button" onClick={() => setFullSizeOpen(true)}><img src={generatedImage} alt="AI-generated virtual try-on result" /></button></article></div><div className="tryon-result-actions"><a className="button button-outline" href={generatedImage} download="fitcheck-virtual-try-on.jpg"><Download size={15} /> Download image</a><button className="button button-wine" disabled={Boolean(savedOutfitId)} onClick={() => saveGeneratedLook(false)}><Check size={15} /> {savedOutfitId ? 'Saved to My Looks' : 'Save to My Looks'}</button><button className={`button ${data.outfits.find((outfit) => outfit.id === savedOutfitId)?.favourite ? 'button-wine' : 'button-outline'}`} onClick={() => saveGeneratedLook(savedOutfitId ? !data.outfits.find((outfit) => outfit.id === savedOutfitId)?.favourite : true)}><Heart size={15} fill={data.outfits.find((outfit) => outfit.id === savedOutfitId)?.favourite ? 'currentColor' : 'none'} /> {data.outfits.find((outfit) => outfit.id === savedOutfitId)?.favourite ? 'Remove from Favourites' : 'Add to Favourites'}</button><button className="button button-quiet" onClick={() => clearCurrentResult()}><RotateCcw size={15} /> Try another outfit</button></div></section>}
    {cropOpen && <Modal title="Crop your full-body photo" eyebrow="KEEP YOUR POSE IN FRAME" onClose={cancelCrop} wide><div className="tryon-crop-stage"><Cropper image={personSource} crop={crop} zoom={zoom} aspect={3 / 4} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_area, pixels) => setCropArea(pixels)} /></div><label className="crop-zoom-control">Zoom <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label><div className="modal-actions"><button className="button button-quiet" onClick={cancelCrop}>Cancel</button><button className="button button-wine" onClick={saveCrop}>Use this crop</button></div></Modal>}
    {fullSizeOpen && <Modal title="Try-on comparison" eyebrow="BEFORE · GARMENT · AFTER" onClose={() => setFullSizeOpen(false)} wide><div className="tryon-fullsize"><img src={generatedImage} alt="Full-size AI-generated virtual try-on result" /></div></Modal>}
  </div>;
}