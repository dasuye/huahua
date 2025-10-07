import { useState, useEffect, useRef } from 'react';

const CanvasApp = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

  // Check screen size on mount and resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      updateCanvasSize();
    };

    const updateCanvasSize = () => {
      const container = document.getElementById('canvas-container');
      if (container) {
        setCanvasSize({
          width: container.clientWidth,
          height: isMobile ? window.innerHeight - 100 : window.innerHeight - 150
        });
      }
    };

    // Initial check
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isMobile]);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;

    // Set initial canvas style
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [canvasSize]);

  // Update canvas context properties when they change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
  }, [color, brushSize]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    setLastPosition({ x, y });
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(lastPosition.x, lastPosition.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    setLastPosition({ x, y });
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const exportCanvas = (format: 'png' | 'jpeg' | 'webp') => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `canvas.${format}`;
    link.href = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.9 : 1.0);
    link.click();
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Top bar for mobile */}
      {isMobile && (
        <div className="bg-blue-500 text-white p-3 flex justify-between items-center md:hidden">
          <button 
            className="bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 px-4 rounded"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            Menu
          </button>
          <h1 className="text-xl font-bold">Smart Canvas</h1>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Side menu for desktop */}
        <div 
          className={`bg-gray-100 p-4 w-64 flex flex-col space-y-4 transition-all duration-300 ${
            isMobile ? (isMenuOpen ? 'absolute top-12 left-0 z-10 h-[calc(100vh-3rem)]' : 'hidden') : 'block'
          }`}
        >
          <h2 className="text-lg font-semibold">Tools</h2>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Tool</label>
              <select 
                className="w-full p-2 border rounded"
                value={tool}
                onChange={(e) => setTool(e.target.value)}
              >
                <option value="brush">Brush</option>
                <option value="eraser">Eraser</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Color</label>
              <input 
                type="color" 
                className="w-full h-10"
                value={color} 
                onChange={(e) => setColor(e.target.value)} 
                disabled={tool === 'eraser'}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Brush Size: {brushSize}px
              </label>
              <input 
                type="range" 
                min="1" 
                max="50" 
                value={brushSize} 
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
          
          <div className="mt-auto space-y-2">
            <button 
              className="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded"
              onClick={clearCanvas}
            >
              Clear Canvas
            </button>
            
            <div className="grid grid-cols-3 gap-2">
              <button 
                className="bg-green-500 hover:bg-green-600 text-white py-2 px-3 rounded text-xs"
                onClick={() => exportCanvas('png')}
              >
                PNG
              </button>
              <button 
                className="bg-green-500 hover:bg-green-600 text-white py-2 px-3 rounded text-xs"
                onClick={() => exportCanvas('jpeg')}
              >
                JPEG
              </button>
              <button 
                className="bg-green-500 hover:bg-green-600 text-white py-2 px-3 rounded text-xs"
                onClick={() => exportCanvas('webp')}
              >
                WEBP
              </button>
            </div>
          </div>
        </div>

        {/* Canvas area */}
        <div 
          id="canvas-container" 
          className={`flex-1 ${isMobile ? 'absolute top-12 w-full h-[calc(100vh-3rem)]' : 'relative'}`}
        >
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="border border-gray-300 bg-white w-full h-full"
            style={{ touchAction: 'none' }}
          />
        </div>
      </div>
    </div>
  );
};

export default CanvasApp;