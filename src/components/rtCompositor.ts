const vertex = `#version 300 es
in vec2 corner;
in vec4 destination;
in vec4 region;
uniform vec2 viewport;
out vec2 uv;
void main() {
  vec2 position = (destination.xy + corner * destination.zw) / viewport;
  gl_Position = vec4(position.x * 2.0 - 1.0, 1.0 - position.y * 2.0, 0.0, 1.0);
  uv = region.xy + corner * region.zw;
}`;

const fragment = `#version 300 es
precision mediump float;
in vec2 uv;
uniform sampler2D artwork;
out vec4 outColor;
void main() {
  outColor = texture(artwork, uv);
}`;

export function createRTCompositor(gl: WebGL2RenderingContext) {
  function compile(kind: number, source: string) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Could not compile RT shader");
    }
    return shader;
  }
  const vert = compile(gl.VERTEX_SHADER, vertex);
  const frag = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram()!;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Could not link RT shaders");
  }

  const buffer = gl.createBuffer()!;
  const corners = gl.createBuffer()!;
  const vao = gl.createVertexArray()!;
  gl.useProgram(program);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, offset] of [["destination", 0], ["region", 16]] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 32, offset);
    gl.vertexAttribDivisor(location, 1);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const viewport = gl.getUniformLocation(program, "viewport");
  const textures = Array.from({ length: 4 }, () => gl.createTexture()!);
  const paper = new Float32Array([0, 0, 1, 1, 0, 0, 1, 1]);

  return {
    upload(sources: HTMLCanvasElement[]) {
      sources.forEach((source, index) => {
        gl.bindTexture(gl.TEXTURE_2D, textures[index]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      });
    },
    render(width: number, height: number, dark: boolean, regions: Float32Array) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(viewport, width, height);
      paper[2] = width;
      paper[3] = height;
      gl.bindTexture(gl.TEXTURE_2D, textures[dark ? 2 : 0]);
      gl.bufferData(gl.ARRAY_BUFFER, paper, gl.STREAM_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
      gl.bindTexture(gl.TEXTURE_2D, textures[dark ? 3 : 1]);
      gl.bufferData(gl.ARRAY_BUFFER, regions, gl.STREAM_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, regions.length / 8);
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(corners);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
