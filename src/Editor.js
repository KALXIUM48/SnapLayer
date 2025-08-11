import React, { useRef, useState, useEffect } from "react";
import { apiFetch } from './api';

function clamp(val, min, max) {
  return Math.max(min, Math.min(val, max));
}

const DEFAULT_FRAME_OPTIONS = [
  {
    label: "Gold Frame",
    url: process.env.PUBLIC_URL + "/goldframe-removebg-preview.png",
    thumb: process.env.PUBLIC_URL + "/goldframe-removebg-preview.png"
  },
  {
    label: "Silver Frame",
    url: process.env.PUBLIC_URL + "/silverframe-removebg-preview.png",
    thumb: process.env.PUBLIC_URL + "/silverframe-removebg-preview.png"
  },
  {
    label: "Bronze Frame",
    url: process.env.PUBLIC_URL + "/bronzeframe-removebg-preview.png",
    thumb: process.env.PUBLIC_URL + "/bronzeframe-removebg-preview.png"
  },
  {
    label: "Black Frame",
    url: process.env.PUBLIC_URL + "/blackframe-removebg-preview.png",
    thumb: process.env.PUBLIC_URL + "/blackframe-removebg-preview.png"
  }
];

const DEFAULT_WALL_OPTIONS = [
  {
    label: "Brick Wall",
    url: process.env.PUBLIC_URL + "/brickwall.jpg",
    thumb: process.env.PUBLIC_URL + "/brickwall.jpg"
  },
  {
    label: "Stone Wall",
    url: process.env.PUBLIC_URL + "/stonewall.jpeg",
    thumb: process.env.PUBLIC_URL + "/stonewall.jpeg"
  },
  {
    label: "Wooden Wall",
    url: process.env.PUBLIC_URL + "/woodenwall.jpeg",
    thumb: process.env.PUBLIC_URL + "/woodenwall.jpeg"
  }
];

function Editor() {
  // Authentication state
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Wall selection and upload
  const [wallOptions, setWallOptions] = useState(DEFAULT_WALL_OPTIONS);
  const [selectedWall, setSelectedWall] = useState(null); // No wall by default
  const [wallUrl, setWallUrl] = useState(null); // No wall by default
  const [wallPreview, setWallPreview] = useState(null);
  
  // Frame selection and upload - Changed to support multiple frames
  const [frameOptions, setFrameOptions] = useState(DEFAULT_FRAME_OPTIONS);
  const [frames, setFrames] = useState([]); // Array of frame objects: {id, url, x, y, width, height, dragging, resizing}
  const [framePreview, setFramePreview] = useState(null);
  
  // Image selection and upload - Changed to support multiple images
  const [imageOptions, setImageOptions] = useState([]); // {label, url, thumb}
  const [images, setImages] = useState([]); // Array of image objects: {id, url, x, y, width, height, dragging, resizing}
  const [imagePreview, setImagePreview] = useState(null);
  
  // Drag/resize states for frames
  const [draggingFrame, setDraggingFrame] = useState(null); // ID of frame being dragged
  const [resizingFrame, setResizingFrame] = useState(null); // ID of frame being resized
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  
  // Drag/resize states for images
  const [draggingImage, setDraggingImage] = useState(null); // ID of image being dragged
  const [resizingImage, setResizingImage] = useState(null); // ID of image being resized
  const [imageDragOffset, setImageDragOffset] = useState({ x: 0, y: 0 });
  const [imageResizeStart, setImageResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  
  // Save/Load states
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [savedCanvases, setSavedCanvases] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({}); // New state for error messages
  const [selectedItem, setSelectedItem] = useState(null); // New state for selected item
  
  const wallRef = useRef();
  const canvasRef = useRef(null);

  // Check authentication on component mount
  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await apiFetch('/api/auth/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        localStorage.removeItem('token');
        setIsAuthenticated(false);
      }
    }
  };

  // Generate unique ID for new items
  const generateId = () => Date.now() + Math.random();

  // Get mouse position relative to the wall/canvas area
  const getRelativeMousePosition = (e) => {
    const rect = wallRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  // Save canvas function
  const handleSaveCanvas = async () => {
    if (!isAuthenticated) {
      setErrors({ general: 'Please log in to save your work. You can log in from the homepage.' });
      return;
    }

    if (!saveName.trim()) {
      setErrors({ general: 'Please enter a name for your canvas before saving.' });
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const canvasData = {
        name: saveName,
        wall: selectedWall ? { url: wallUrl, label: 'Selected Wall' } : null,
        frames: frames.map(frame => ({
          id: frame.id,
          url: frame.url,
          label: 'Frame',
          x: frame.x,
          y: frame.y,
          width: frame.width,
          height: frame.height
        })),
        images: images.map(image => ({
          id: image.id,
          url: image.url,
          label: 'Image',
          x: image.x,
          y: image.y,
          width: image.width,
          height: image.height
        })),
        uploadedFiles: [] // Will be populated with uploaded files
      };

      const response = await apiFetch('/api/canvas/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(canvasData)
      });

      if (response.ok) {
        const data = await response.json();
        setShowSaveModal(false);
        setSaveName('');
        // Show success message
        setErrors({ success: `Canvas "${saveName}" saved successfully! You can load it anytime from the Load Canvas button.` });
        // Clear success message after 3 seconds
        setTimeout(() => setErrors({}), 3000);
        // Refresh saved canvases list
        loadSavedCanvases();
      } else {
        const errorData = await response.json();
        setErrors({ general: errorData.message || 'Failed to save canvas. Please try again.' });
      }
    } catch (error) {
      console.error('Error saving canvas:', error);
      setErrors({ general: 'Failed to save canvas. Please check your connection and try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Load saved canvases
  const loadSavedCanvases = async () => {
    if (!isAuthenticated) return;

    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/canvas/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSavedCanvases(data.canvases);
      }
    } catch (error) {
      console.error('Error loading saved canvases:', error);
    }
  };

  // Load specific canvas
  const handleLoadCanvas = async (canvasId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch(`/api/canvas/${canvasId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const canvas = data.canvas;
        
        // Load wall
        if (canvas.wall) {
          setSelectedWall(canvas.wall.url);
          setWallUrl(canvas.wall.url);
          setWallPreview(canvas.wall.url);
        }

        // Load frames
        if (canvas.frames && canvas.frames.length > 0) {
          setFrames(canvas.frames);
        }

        // Load images
        if (canvas.images && canvas.images.length > 0) {
          setImages(canvas.images);
        }

        setShowLoadModal(false);
        // Show success message
        setErrors({ success: `Canvas "${canvas.name}" loaded successfully! All your frames and images have been restored.` });
        // Clear success message after 3 seconds
        setTimeout(() => setErrors({}), 3000);
      } else {
        setErrors({ general: 'Failed to load canvas. Please try again.' });
      }
    } catch (error) {
      console.error('Error loading canvas:', error);
      setErrors({ general: 'Failed to load canvas. Please check your connection and try again.' });
    }
  };

  // Delete saved canvas
  const handleDeleteCanvas = async (canvasId) => {
    if (!window.confirm('Are you sure you want to delete this canvas? This action cannot be undone.')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch(`/api/canvas/${canvasId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        // Show success message
        setErrors({ success: 'Canvas deleted successfully! It has been removed from your saved canvases.' });
        // Clear success message after 3 seconds
        setTimeout(() => setErrors({}), 3000);
        loadSavedCanvases();
      } else {
        setErrors({ general: 'Failed to delete canvas. Please try again.' });
      }
    } catch (error) {
      console.error('Error deleting canvas:', error);
      setErrors({ general: 'Failed to delete canvas. Please check your connection and try again.' });
    }
  };

  // Handle resize from sidebar
  const handleResizeSelected = (newWidth, newHeight) => {
    if (!selectedItem) return;

    if (selectedItem.type === 'frame') {
      setFrames(prev => prev.map(frame => 
        frame.id === selectedItem.id 
          ? { ...frame, width: newWidth, height: newHeight }
          : frame
      ));
    } else if (selectedItem.type === 'image') {
      setImages(prev => prev.map(image => 
        image.id === selectedItem.id 
          ? { ...image, width: newWidth, height: newHeight }
          : image
      ));
    }
  };

  // Handle remove selected item
  const handleRemoveSelected = () => {
    if (!selectedItem) return;

    if (selectedItem.type === 'frame') {
      handleRemoveFrame(selectedItem.id);
    } else if (selectedItem.type === 'image') {
      handleRemoveImage(selectedItem.id);
    }
    setSelectedItem(null);
  };

  // Get selected item details
  const getSelectedItemDetails = () => {
    if (!selectedItem) return null;

    if (selectedItem.type === 'frame') {
      return frames.find(f => f.id === selectedItem.id);
    } else if (selectedItem.type === 'image') {
      return images.find(img => img.id === selectedItem.id);
    }
    return null;
  };

  // Download handler - Updated to handle multiple frames and images
  const handleDownload = async () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const drawWithObjectFit = (imageUrl, fit, dx, dy, dWidth, dHeight) => {
      return new Promise((resolve) => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const iw = img.width; const ih = img.height;
          const ar = iw / ih; const dar = dWidth / dHeight;
          let sx = 0, sy = 0, sw = iw, sh = ih;
          if (fit === 'cover') {
            // Crop the source so it fully covers destination
            if (ar > dar) {
              // Source is wider
              const newSw = ih * dar;
              sx = (iw - newSw) / 2;
              sw = newSw;
            } else {
              // Source is taller
              const newSh = iw / dar;
              sy = (ih - newSh) / 2;
              sh = newSh;
            }
          } else if (fit === 'contain') {
            // Compute destination drawing size preserving aspect
            let drawW = dWidth; let drawH = dHeight;
            if (ar > dar) {
              drawH = dWidth / ar;
            } else {
              drawW = dHeight * ar;
            }
            const offsetX = dx + (dWidth - drawW) / 2;
            const offsetY = dy + (dHeight - drawH) / 2;
            ctx.drawImage(img, 0, 0, iw, ih, offsetX, offsetY, drawW, drawH);
            resolve();
            return;
          }
          // Default draw (cover or fill)
          ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dWidth, dHeight);
          resolve();
        };
        img.src = imageUrl;
      });
    };
    // Clear
    ctx.clearRect(0, 0, 600, 400);
    // Draw wall
    if (wallUrl) {
      await new Promise((resolve) => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => { ctx.drawImage(img, 0, 0, 600, 400); resolve(); };
        img.src = wallUrl;
      });
    } else {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 600, 400);
    }
    // Draw frames first (below)
    for (const frame of frames) {
      await drawWithObjectFit(frame.url, 'contain', frame.x, frame.y, frame.width, frame.height);
    }
    // Draw images above frames with rounded corners and cover fit
    for (const image of images) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(image.x, image.y, image.width, image.height, 8);
      ctx.clip();
      await drawWithObjectFit(image.url, 'cover', image.x, image.y, image.width, image.height);
      ctx.restore();
      // Border to match UI
      ctx.strokeStyle = '#e53935';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(image.x, image.y, image.width, image.height, 8);
      ctx.stroke();
    }
    // Download
    const link = document.createElement('a');
    link.download = 'snaplayer-canvas.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Wall upload - support both click to open file dialog and file input change
  const handleWallUpload = (e) => {
    if (e.type === 'click') {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.onchange = (fileEvent) => {
        const file = fileEvent.target.files?.[0];
        if (file) {
          const url = URL.createObjectURL(file);
          const newWall = { label: file.name, url, thumb: url };
          setWallOptions((opts) => [...opts, newWall]);
          setSelectedWall(url);
          setWallUrl(url);
          setWallPreview(url);
        }
      };
      fileInput.click();
      return;
    }

    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newWall = { label: file.name, url, thumb: url };
      setWallOptions((opts) => [...opts, newWall]);
      setSelectedWall(url);
      setWallUrl(url);
      setWallPreview(url);
    }
  };

  // Wall selection
  const handleSelectWall = (url) => {
    setSelectedWall(url);
    setWallUrl(url);
    setWallPreview(url);
  };

  // Remove wall
  const handleRemoveWall = () => {
    setSelectedWall(null);
    setWallUrl(null);
    setWallPreview(null);
  };

  // Frame upload - Updated to handle both click and file input events
  const handleFrameUpload = (e) => {
    // If it's a click event (from the + Add Frame button), trigger file input
    if (e.type === 'click') {
      // Create a temporary file input and trigger it
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.onchange = (fileEvent) => {
        const file = fileEvent.target.files?.[0];
        if (file) {
          const url = URL.createObjectURL(file);
          const newFrame = { label: file.name, url, thumb: url };
          setFrameOptions((opts) => [...opts, newFrame]);
          setFramePreview(url);
          // Add new frame to frames array
          const newFrameObj = {
            id: generateId(),
            url: url,
            x: 300 + Math.random() * 100,
            y: 100 + Math.random() * 100,
            width: 200,
            height: 150
          };
          setFrames(prev => [...prev, newFrameObj]);
        }
      };
      fileInput.click();
      return;
    }

    // If it's a file input change event
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newFrame = { label: file.name, url, thumb: url };
      setFrameOptions((opts) => [...opts, newFrame]);
      setFramePreview(url);
      // Add new frame to frames array
      const newFrameObj = {
        id: generateId(),
        url: url,
        x: 300 + Math.random() * 100,
        y: 100 + Math.random() * 100,
        width: 200,
        height: 150
      };
      setFrames(prev => [...prev, newFrameObj]);
    }
  };

  // Frame selection - Updated to add to frames array
  const handleSelectFrame = (url) => {
    setFramePreview(url);
    // Add new frame to frames array
    const newFrameObj = {
      id: generateId(),
      url: url,
      x: 300 + Math.random() * 100,
      y: 100 + Math.random() * 100,
      width: 200,
      height: 150
    };
    setFrames(prev => [...prev, newFrameObj]);
  };

  // Remove specific frame
  const handleRemoveFrame = (frameId) => {
    setFrames(prev => prev.filter(frame => frame.id !== frameId));
  };

  // Remove all frames
  const handleRemoveAllFrames = () => {
    setFrames([]);
  };

  // Image upload - Updated to handle both click and file input events
  const handleImageUpload = (e) => {
    // If it's a click event (from the + Add Image button), trigger file input
    if (e.type === 'click') {
      // Create a temporary file input and trigger it
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.onchange = (fileEvent) => {
        const file = fileEvent.target.files?.[0];
        if (file) {
          const url = URL.createObjectURL(file);
          const newImage = { label: file.name, url, thumb: url };
          setImageOptions((opts) => [...opts, newImage]);
          setImagePreview(url);
          // Add new image to images array
          const newImageObj = {
            id: generateId(),
            url: url,
            x: 100 + Math.random() * 100,
            y: 100 + Math.random() * 100,
            width: 200,
            height: 150
          };
          setImages(prev => [...prev, newImageObj]);
        }
      };
      fileInput.click();
      return;
    }

    // If it's a file input change event
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newImage = { label: file.name, url, thumb: url };
      setImageOptions((opts) => [...opts, newImage]);
      setImagePreview(url);
      // Add new image to images array
      const newImageObj = {
        id: generateId(),
        url: url,
        x: 100 + Math.random() * 100,
        y: 100 + Math.random() * 100,
        width: 200,
        height: 150
      };
      setImages(prev => [...prev, newImageObj]);
    }
  };

  // Image selection - Updated to add to images array
  const handleSelectImage = (url) => {
    setImagePreview(url);
    // Add new image to images array
    const newImageObj = {
      id: generateId(),
      url: url,
      x: 100 + Math.random() * 100,
      y: 100 + Math.random() * 100,
      width: 200,
      height: 150
    };
    setImages(prev => [...prev, newImageObj]);
  };

  // Remove specific image
  const handleRemoveImage = (imageId) => {
    setImages(prev => prev.filter(image => image.id !== imageId));
  };

  // Remove all images
  const handleRemoveAllImages = () => {
    setImages([]);
  };

  // Frame drag/resize handlers - Updated for multiple frames
  const handleFrameMouseDown = (e, frameId) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingFrame(frameId);
    setSelectedItem({ type: 'frame', id: frameId });
    const frame = frames.find(f => f.id === frameId);
    if (frame) {
      const pos = getRelativeMousePosition(e);
      setDragOffset({
        x: pos.x - frame.x,
        y: pos.y - frame.y
      });
    }
  };

  const handleFrameResizeMouseDown = (e, frameId) => {
    e.stopPropagation();
    setResizingFrame(frameId);
    const frame = frames.find(f => f.id === frameId);
    if (frame) {
      setResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: frame.width,
        height: frame.height,
      });
    }
  };

  // Image drag/resize handlers - Updated for multiple images
  const handleImageMouseDown = (e, imageId) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingImage(imageId);
    setSelectedItem({ type: 'image', id: imageId });
    const image = images.find(img => img.id === imageId);
    if (image) {
      const pos = getRelativeMousePosition(e);
      setDragOffset({
        x: pos.x - image.x,
        y: pos.y - image.y
      });
      // Bring clicked image to front
      setImages(prev => {
        const index = prev.findIndex(i => i.id === imageId);
        if (index === -1) return prev;
        const next = [...prev];
        const [picked] = next.splice(index, 1);
        next.push(picked);
        return next;
      });
    }
  };

  const handleImageResizeMouseDown = (e, imageId) => {
    e.stopPropagation();
    setResizingImage(imageId);
    const image = images.find(img => img.id === imageId);
    if (image) {
      setImageResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: image.width,
        height: image.height,
      });
    }
  };

  // Mouse move for drag/resize - Updated for multiple items
  const handleWallMouseMove = (e) => {
    const pos = getRelativeMousePosition(e);
    if (draggingFrame) {
      const frame = frames.find(f => f.id === draggingFrame);
      if (frame) {
        const newX = clamp(pos.x - dragOffset.x, 0, 600 - frame.width);
        const newY = clamp(pos.y - dragOffset.y, 0, 400 - frame.height);
        setFrames(prev => prev.map(f => 
          f.id === draggingFrame ? { ...f, x: newX, y: newY } : f
        ));
      }
    } else if (resizingFrame) {
      const frame = frames.find(f => f.id === resizingFrame);
      if (frame) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        let newWidth = resizeStart.width;
        let newHeight = resizeStart.height;

        if (Math.abs(deltaX) >= Math.abs(deltaY)) {
          newWidth = clamp(resizeStart.width + deltaX, 50, 600 - frame.x);
        } else {
          newHeight = clamp(resizeStart.height + deltaY, 50, 400 - frame.y);
        }

        setFrames(prev => prev.map(f => 
          f.id === resizingFrame ? { ...f, width: newWidth, height: newHeight } : f
        ));
      }
    } else if (draggingImage) {
      const image = images.find(img => img.id === draggingImage);
      if (image) {
        let newX = clamp(pos.x - imageDragOffset.x, 0, 600 - image.width);
        let newY = clamp(pos.y - imageDragOffset.y, 0, 400 - image.height);
        setImages(prev => prev.map(img => 
          img.id === draggingImage ? { ...img, x: newX, y: newY } : img
        ));
      }
    } else if (resizingImage) {
      const image = images.find(img => img.id === resizingImage);
      if (image) {
        const deltaX = e.clientX - imageResizeStart.x;
        const deltaY = e.clientY - imageResizeStart.y;
        let newWidth = imageResizeStart.width;
        let newHeight = imageResizeStart.height;

        if (Math.abs(deltaX) >= Math.abs(deltaY)) {
          newWidth = clamp(imageResizeStart.width + deltaX, 50, 600 - image.x);
        } else {
          newHeight = clamp(imageResizeStart.height + deltaY, 50, 400 - image.y);
        }

        setImages(prev => prev.map(img => 
          img.id === resizingImage ? { ...img, width: newWidth, height: newHeight } : img
        ));
      }
    }
  };

  const handleWallMouseUp = () => {
    setDraggingFrame(null);
    setResizingFrame(null);
    setDraggingImage(null);
    setResizingImage(null);
  };

  // UI
  return (
    <div style={{ display: 'flex', minHeight: '100vh', height: '100vh', overflow: 'hidden', background: '#181818', color: '#fff', fontFamily: 'sans-serif' }}>
      {/* Left Column: Controls */}
      <div className="editor-sidebar-scroll" style={{ width: 300, padding: 24, background: '#181818', borderRight: '1px solid #2c2c2c', overflowY: 'auto', maxHeight: '100vh' }}>
        <h2 style={{ color: '#e53935', marginBottom: 24 }}>Controls</h2>
        
        {/* Selected Item Controls */}
        {selectedItem && (
          <div style={{ marginBottom: 24, padding: 16, background: '#202020', borderRadius: 10, border: '1px solid #2e2e2e', boxShadow: '0 4px 14px rgba(0,0,0,0.25)', position: 'relative' }}>
            <h3 style={{ color: '#e53935', marginBottom: 12, fontSize: 16 }}>
              Selected {selectedItem.type === 'frame' ? 'Frame' : 'Image'}
            </h3>
            <button
              onClick={() => setSelectedItem(null)}
              aria-label="Close size panel"
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                background: 'transparent',
                border: '1px solid #333',
                color: '#aaa',
                width: 28,
                height: 28,
                borderRadius: 6,
                cursor: 'pointer'
              }}
            >
              ×
            </button>
            {(() => {
              const item = getSelectedItemDetails();
              if (!item) return null;
              const maxWidth = 600 - item.x;
              const maxHeight = 400 - item.y;
              const controlLabelStyle = { color: '#bbb', fontSize: 12, display: 'block', marginBottom: 6, letterSpacing: 0.2 };
              const numberInputStyle = {
                width: 80,
                padding: '6px 8px',
                background: '#151515',
                border: '1px solid #333',
                borderRadius: 6,
                color: '#fff'
              };
              const stepBtnStyle = (side) => ({
                padding: '6px 10px',
                background: '#151515',
                border: '1px solid #333',
                borderRadius: side === 'left' ? '6px 0 0 6px' : '0 6px 6px 0',
                color: '#aaa',
                cursor: 'pointer'
              });
              
              return (
                <div>
                  <div style={{ marginBottom: 12 }}>
                    <img 
                      src={item.url} 
                      alt={selectedItem.type} 
                      style={{ 
                        width: 60, 
                        height: 60, 
                        objectFit: 'cover', 
                        borderRadius: 4,
                        border: '1px solid #444'
                      }} 
                    />
                  </div>
                  
                  {/* Size Controls - Professional UI */}
                  <div style={{ marginBottom: 16, background: '#181818', border: '1px solid #2a2a2a', borderRadius: 8, padding: 12 }}>
                    {/* Width Row */}
                    <div style={{ marginBottom: 12 }}>
                      <label style={controlLabelStyle}>Width</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ display: 'flex' }}>
                          <button
                            onClick={() => handleResizeSelected(clamp(item.width - 10, 50, maxWidth), item.height)}
                            style={stepBtnStyle('left')}
                          >
                            −
                          </button>
                          <button
                            onClick={() => handleResizeSelected(clamp(item.width + 10, 50, maxWidth), item.height)}
                            style={stepBtnStyle('right')}
                          >
                            +
                          </button>
                        </div>
                        <input
                          type="number"
                          value={item.width}
                          min={50}
                          max={maxWidth}
                          onChange={(e) => {
                            const next = parseInt(e.target.value || '0', 10);
                            if (!Number.isNaN(next)) {
                              handleResizeSelected(clamp(next, 50, maxWidth), item.height);
                            }
                          }}
                          style={numberInputStyle}
                        />
                        <div style={{ flex: 1 }}>
                          <input
                            type="range"
                            min={50}
                            max={maxWidth}
                            value={item.width}
                            onChange={(e) => handleResizeSelected(parseInt(e.target.value, 10), item.height)}
                            style={{ width: '100%' }}
                          />
                        </div>
                        <span style={{ color: '#777', fontSize: 12 }}>px</span>
                      </div>
                    </div>
                    {/* Height Row */}
                    <div>
                      <label style={controlLabelStyle}>Height</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ display: 'flex' }}>
                          <button
                            onClick={() => handleResizeSelected(item.width, clamp(item.height - 10, 50, maxHeight))}
                            style={stepBtnStyle('left')}
                          >
                            −
                          </button>
                          <button
                            onClick={() => handleResizeSelected(item.width, clamp(item.height + 10, 50, maxHeight))}
                            style={stepBtnStyle('right')}
                          >
                            +
                          </button>
                        </div>
                        <input
                          type="number"
                          value={item.height}
                          min={50}
                          max={maxHeight}
                          onChange={(e) => {
                            const next = parseInt(e.target.value || '0', 10);
                            if (!Number.isNaN(next)) {
                              handleResizeSelected(item.width, clamp(next, 50, maxHeight));
                            }
                          }}
                          style={numberInputStyle}
                        />
                        <div style={{ flex: 1 }}>
                          <input
                            type="range"
                            min={50}
                            max={maxHeight}
                            value={item.height}
                            onChange={(e) => handleResizeSelected(item.width, parseInt(e.target.value, 10))}
                            style={{ width: '100%' }}
                          />
                        </div>
                        <span style={{ color: '#777', fontSize: 12 }}>px</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Position Display */}
                  <div style={{ marginBottom: 16, fontSize: 12, color: '#aaa' }}>
                    <div>Position: X: {item.x}px, Y: {item.y}px</div>
                  </div>
                  
                  {/* Remove Button */}
                  <button
                    onClick={handleRemoveSelected}
                    style={{
                      width: '100%',
                      background: '#e53935',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 4,
                      padding: '8px 12px',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 500
                    }}
                  >
                    Remove {selectedItem.type === 'frame' ? 'Frame' : 'Image'}
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        {/* Wall Selection */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ color: '#e53935', marginBottom: 12 }}>Background Walls</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {wallOptions.map((wall) => (
              <div
                key={wall.url}
                onClick={() => handleSelectWall(wall.url)}
                style={{
                  cursor: 'pointer',
                  border: selectedWall === wall.url ? '2px solid #e53935' : '2px solid #444',
                  borderRadius: 8,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                <img
                  src={wall.thumb}
                  alt={wall.label}
                  style={{
                    width: '100%',
                    height: 60,
                    objectFit: 'cover',
                    filter: selectedWall === wall.url ? 'brightness(1.1)' : 'brightness(0.8)',
                  }}
                />
                <div style={{ padding: 4, fontSize: 10, color: '#aaa', textAlign: 'center' }}>
                  {wall.label}
                </div>
              </div>
            ))}
            {wallPreview && !wallOptions.some(w => w.url === wallPreview) && (
              <div
                onClick={() => handleSelectWall(wallPreview)}
                style={{
                  cursor: 'pointer',
                  border: selectedWall === wallPreview ? '2px solid #e53935' : '2px solid #444',
                  borderRadius: 8,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                <img
                  src={wallPreview}
                  alt="Wall Preview"
                  style={{
                    width: '100%',
                    height: 60,
                    objectFit: 'cover',
                    filter: selectedWall === wallPreview ? 'brightness(1.1)' : 'brightness(0.8)',
                  }}
                />
                <div style={{ padding: 4, fontSize: 10, color: '#aaa', textAlign: 'center' }}>
                  Uploaded
                </div>
              </div>
            )}
            <div
              onClick={handleWallUpload}
              style={{
                cursor: 'pointer',
                border: '2px dashed #444',
                borderRadius: 8,
                height: 60,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#aaa',
                fontSize: 12,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => e.target.style.borderColor = '#e53935'}
              onMouseLeave={(e) => e.target.style.borderColor = '#444'}
            >
              + Add Background
            </div>
          </div>
          <button onClick={handleRemoveWall} style={{ background: '#222', color: '#e53935', border: '1px solid #e53935', borderRadius: 4, padding: '6px 12px', marginTop: 4, cursor: 'pointer' }}>Remove Wall</button>
        </div>

        {/* Frame Selection */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ color: '#e53935', marginBottom: 12 }}>
            Frames ({frames.length})
            {frames.length > 0 && (
              <button
                onClick={handleRemoveAllFrames}
                style={{
                  float: 'right',
                  background: '#222',
                  color: '#e53935',
                  border: '1px solid #e53935',
                  borderRadius: 4,
                  padding: '2px 8px',
                  fontSize: 10,
                  cursor: 'pointer'
                }}
              >
                Remove All
              </button>
            )}
          </h3>
          {/* Default Frame Options */}
          <div style={{ marginBottom: 12 }}>
            <h4 style={{ color: '#bbb', margin: '0 0 8px 0', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Default Frames</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {frameOptions.map((opt) => (
                <div
                  key={opt.url}
                  onClick={() => handleSelectFrame(opt.url)}
                  style={{
                    cursor: 'pointer',
                    border: '1px solid #444',
                    borderRadius: 8,
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                    background: '#111'
                  }}
                >
                  <img
                    src={opt.thumb}
                    alt={opt.label}
                    style={{ width: '100%', height: 60, objectFit: 'contain', background: '#111' }}
                  />
                  <div style={{ padding: 4, fontSize: 10, color: '#aaa', textAlign: 'center' }}>{opt.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {frames.map((frame) => (
              <div
                key={frame.id}
                onClick={() => setSelectedItem({ type: 'frame', id: frame.id })}
                style={{
                  cursor: 'pointer',
                  border: selectedItem?.type === 'frame' && selectedItem?.id === frame.id ? '2px solid #e53935' : '1px solid #444',
                  borderRadius: 8,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                <img
                  src={frame.url}
                  alt="Frame"
                  style={{
                    width: '100%',
                    height: 60,
                    objectFit: 'contain',
                    background: '#111',
                    filter: selectedItem?.type === 'frame' && selectedItem?.id === frame.id ? 'brightness(1.1)' : 'brightness(0.8)',
                  }}
                />
                <div style={{ padding: 4, fontSize: 10, color: '#aaa', textAlign: 'center' }}>
                  Frame {String(frame.id).slice(-4)}
                </div>
              </div>
            ))}
            <div
              onClick={handleFrameUpload}
              style={{
                cursor: 'pointer',
                border: '2px dashed #444',
                borderRadius: 8,
                height: 60,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#aaa',
                fontSize: 12,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => e.target.style.borderColor = '#e53935'}
              onMouseLeave={(e) => e.target.style.borderColor = '#444'}
            >
              + Add Frame
            </div>
          </div>
          <button onClick={handleRemoveAllFrames} style={{ background: '#222', color: '#e53935', border: '1px solid #e53935', borderRadius: 4, padding: '6px 12px', marginTop: 8, cursor: 'pointer' }}>Remove All Frames</button>
        </div>

        {/* Image Selection */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ color: '#e53935', marginBottom: 12 }}>
            Images ({images.length})
            {images.length > 0 && (
              <button
                onClick={handleRemoveAllImages}
                style={{
                  float: 'right',
                  background: '#222',
                  color: '#e53935',
                  border: '1px solid #e53935',
                  borderRadius: 4,
                  padding: '2px 8px',
                  fontSize: 10,
                  cursor: 'pointer'
                }}
              >
                Remove All
              </button>
            )}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {images.map((image) => (
              <div
                key={image.id}
                onClick={() => setSelectedItem({ type: 'image', id: image.id })}
                style={{
                  cursor: 'pointer',
                  border: selectedItem?.type === 'image' && selectedItem?.id === image.id ? '2px solid #e53935' : '1px solid #444',
                  borderRadius: 8,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                <img
                  src={image.url}
                  alt="Image"
                  style={{
                    width: '100%',
                    height: 60,
                    objectFit: 'cover',
                    background: '#111',
                    filter: selectedItem?.type === 'image' && selectedItem?.id === image.id ? 'brightness(1.1)' : 'brightness(0.8)',
                  }}
                />
                <div style={{ padding: 4, fontSize: 10, color: '#aaa', textAlign: 'center' }}>
                  Image {String(image.id).slice(-4)}
                </div>
              </div>
            ))}
            <div
              onClick={handleImageUpload}
              style={{
                cursor: 'pointer',
                border: '2px dashed #444',
                borderRadius: 8,
                height: 60,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#aaa',
                fontSize: 12,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => e.target.style.borderColor = '#e53935'}
              onMouseLeave={(e) => e.target.style.borderColor = '#444'}
            >
              + Add Image
            </div>
          </div>
          <button onClick={handleRemoveAllImages} style={{ background: '#222', color: '#e53935', border: '1px solid #e53935', borderRadius: 4, padding: '6px 12px', marginTop: 8, cursor: 'pointer' }}>Remove All Images</button>
        </div>

        {/* Save/Load Buttons */}
        {isAuthenticated && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ color: '#e53935', marginBottom: 12 }}>Save & Load</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                onClick={() => setShowSaveModal(true)}
                style={{
                  background: '#e53935',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500
                }}
              >
                Save Canvas
              </button>
              <button
                onClick={() => {
                  setShowLoadModal(true);
                  loadSavedCanvases();
                }}
                style={{
                  background: '#222',
                  color: '#e53935',
                  border: '1px solid #e53935',
                  borderRadius: 4,
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500
                }}
              >
                Load Canvas
              </button>
            </div>
          </div>
        )}
      </div>
      {/* Right Column: Main Editing Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ display: 'flex', width: '100%', maxWidth: 900, justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
          <h2 style={{ color: '#e53935', margin: 0 }}>Image Editor</h2>
        </div>
        <a href="/" style={{
          position: 'fixed',
          top: 16,
          right: 24,
          padding: '8px 12px',
          background: '#222',
          color: '#e53935',
          border: '1px solid #e53935',
          borderRadius: 6,
          textDecoration: 'none',
          fontSize: 14,
          zIndex: 10001
        }}>Home</a>
        
        {/* Custom Messages Display */}
        {errors.success && (
          <div style={{ 
            position: 'fixed', 
            top: 20, 
            left: '50%', 
            transform: 'translateX(-50%)', 
            background: '#2d5a2d', 
            border: '1px solid #4caf50', 
            borderRadius: 8, 
            padding: '12px 24px', 
            color: '#4caf50',
            fontSize: 14,
            fontWeight: 500,
            zIndex: 10000,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            maxWidth: '80%',
            textAlign: 'center'
          }}>
            ✅ {errors.success}
          </div>
        )}
        
        {errors.general && (
          <div style={{ 
            position: 'fixed', 
            top: 20, 
            left: '50%', 
            transform: 'translateX(-50%)', 
            background: '#2c1a1a', 
            border: '1px solid #e53935', 
            borderRadius: 8, 
            padding: '12px 24px', 
            color: '#e53935',
            fontSize: 14,
            fontWeight: 500,
            zIndex: 10000,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            maxWidth: '80%',
            textAlign: 'center'
          }}>
            ❌ {errors.general}
          </div>
        )}
        
        <div
          id="bg-area"
          ref={wallRef}
          style={{
            width: 600,
            height: 400,
            margin: '32px auto',
            position: 'relative',
            border: '2px solid #e53935',
            borderRadius: 8,
            overflow: 'hidden',
            boxShadow: '0 4px 24px rgba(229,57,53,0.10)',
            background: '#fff',
            userSelect: draggingFrame || resizingFrame || draggingImage || resizingImage ? 'none' : 'auto',
          }}
          onMouseMove={handleWallMouseMove}
          onMouseUp={handleWallMouseUp}
          onMouseLeave={handleWallMouseUp}
        >
          {/* Render selected wall background */}
          {wallUrl && (
            <img src={wallUrl} alt="Wall Background" style={{ position: 'absolute', left: 0, top: 0, width: 600, height: 400, objectFit: 'cover', zIndex: 1, pointerEvents: 'none' }} />
          )}
          {/* Render frames first so images always appear above */}
          {frames.map((frame) => (
            <div
              key={frame.id}
              style={{
                position: 'absolute',
                left: frame.x,
                top: frame.y,
                width: frame.width,
                height: frame.height,
                zIndex: 2,
                cursor: draggingFrame === frame.id ? 'grabbing' : 'grab',
                boxSizing: 'border-box',
              }}
              onMouseDown={(e) => handleFrameMouseDown(e, frame.id)}
            >
              <img
                src={frame.url}
                alt="Frame"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  zIndex: 2,
                }}
                draggable={false}
              />
            </div>
          ))}
          {/* Render uploaded images above frames */}
          {images.map((image) => (
            <div
              key={image.id}
              style={{
                position: 'absolute',
                left: image.x,
                top: image.y,
                width: image.width,
                height: image.height,
                zIndex: 4,
                pointerEvents: 'auto',
              }}
              onMouseDown={(e) => handleImageMouseDown(e, image.id)}
            >
              <img
                src={image.url}
                alt="Uploaded"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: 8,
                  background: '#111',
                  border: '2px solid #e53935',
                  userSelect: 'none',
                  zIndex: 1,
                  cursor: draggingImage === image.id ? 'grabbing' : 'grab',
                }}
                draggable={false}
              />
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', color: '#aaa' }}>
          <p>Choose or upload multiple walls, frames, and images. Each item can be dragged, resized, and removed individually.</p>
          {!isAuthenticated && (
            <p style={{ color: '#e53935', marginTop: 8 }}>
              <a href="/" style={{ color: '#e53935', textDecoration: 'underline' }}>Log in</a> to save your work!
            </p>
          )}
        </div>
        {/* Add the hidden canvas and Download button to the UI (below the editor area) */}
        <canvas ref={canvasRef} width={600} height={400} style={{ display: 'none' }} />
        <button onClick={handleDownload} style={{ margin: '16px auto 0', display: 'block', background: '#e53935', color: '#fff', fontWeight: 700, fontSize: 18, border: 'none', borderRadius: 4, padding: '10px 28px', cursor: 'pointer', letterSpacing: 1 }}>Download</button>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#181818', padding: 32, borderRadius: 8, width: 400, border: '1px solid #2c2c2c' }}>
            <h2 style={{ color: '#e53935', marginBottom: 24, textAlign: 'center' }}>Save Your Canvas</h2>
            <p style={{ color: '#aaa', fontSize: 14, marginBottom: 16, textAlign: 'center' }}>
              Give your canvas a name so you can find it later. Your frames, images, and their positions will be saved.
            </p>
            <input
              type="text"
              placeholder="Enter canvas name (e.g., 'My Design 1')"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              style={{ width: '100%', padding: 12, marginBottom: 24, background: '#222', border: '1px solid #444', borderRadius: 4, color: '#fff' }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={handleSaveCanvas}
                disabled={isLoading}
                style={{ flex: 1, background: '#e53935', color: '#fff', border: 'none', borderRadius: 4, padding: 12, cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 700, opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading ? 'Saving...' : 'Save Canvas'}
              </button>
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setSaveName('');
                }}
                style={{ flex: 1, background: '#222', color: '#e53935', border: '1px solid #e53935', borderRadius: 4, padding: 12, cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Load Modal */}
      {showLoadModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#181818', padding: 32, borderRadius: 8, width: 500, maxHeight: 400, border: '1px solid #2c2c2c', overflow: 'auto' }}>
            <h2 style={{ color: '#e53935', marginBottom: 24, textAlign: 'center' }}>Load Saved Canvas</h2>
            <p style={{ color: '#aaa', fontSize: 14, marginBottom: 16, textAlign: 'center' }}>
              Choose a saved canvas to load. This will replace your current canvas with the saved one.
            </p>
            {savedCanvases.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#aaa', padding: '20px' }}>
                <p style={{ marginBottom: 8 }}>No saved canvases found.</p>
                <p style={{ fontSize: 12 }}>Save your first canvas to see it here!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {savedCanvases.map((canvas) => (
                  <div key={canvas._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: '#222', borderRadius: 4, border: '1px solid #444' }}>
                    <div>
                      <div style={{ color: '#fff', fontWeight: 700 }}>{canvas.name}</div>
                      <div style={{ color: '#aaa', fontSize: 12 }}>
                        {new Date(canvas.updatedAt).toLocaleDateString()} - {canvas.frames?.length || 0} frames, {canvas.images?.length || 0} images
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => handleLoadCanvas(canvas._id)}
                        style={{ background: '#e53935', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer' }}
                      >
                        Load
                      </button>
                      <button
                        onClick={() => handleDeleteCanvas(canvas._id)}
                        style={{ background: '#222', color: '#e53935', border: '1px solid #e53935', borderRadius: 4, padding: '6px 12px', cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowLoadModal(false)}
              style={{ width: '100%', background: '#222', color: '#e53935', border: '1px solid #e53935', borderRadius: 4, padding: 12, cursor: 'pointer', marginTop: 16 }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Editor; 