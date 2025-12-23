import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Dashboard
  getDashboardSummary(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/summary`);
  }

  getDashboardAlerts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/alerts`);
  }

  getDashboardLogs(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/logs`);
  }

  searchDashboard(q: string, tipo?: string): Observable<any> {
    const params = tipo ? `q=${q}&tipo=${tipo}` : `q=${q}`;
    return this.http.get(`${this.apiUrl}/dashboard/search?${params}`);
  }

  // Categorias
  getCategorias(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categoria`);
  }

  getCategoriasAtivas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categoria/ativas`);
  }

  getCategoria(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/categoria/${id}`);
  }

  createCategoria(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/categoria`, data);
  }

  updateCategoria(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/categoria/${id}`, data);
  }

  inativarCategoria(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/categoria/${id}/inativar`, {});
  }

  deleteCategoria(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/categoria/${id}`);
  }

  getProdutosESubcategoriasCategoria(categoriaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/categoria/${categoriaId}/produtos-e-subcategorias`);
  }

  // Subcategorias Nível 1
  getSubcategoriasNivel1(categoriaId?: number): Observable<any> {
    let url = `${this.apiUrl}/subcategoria-nivel1`;
    if (categoriaId) {
      url += `?categoriaId=${categoriaId}`;
    }
    return this.http.get(url);
  }

  getSubcategoriasNivel1Ativas(categoriaId?: number): Observable<any> {
    let url = `${this.apiUrl}/subcategoria-nivel1/ativas`;
    if (categoriaId) {
      url += `?categoriaId=${categoriaId}`;
    }
    return this.http.get(url);
  }

  createSubcategoriaNivel1(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/subcategoria-nivel1`, data);
  }

  updateSubcategoriaNivel1(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/subcategoria-nivel1/${id}`, data);
  }

  deleteSubcategoriaNivel1(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/subcategoria-nivel1/${id}`);
  }

  // Subcategorias Nível 2
  getSubcategoriasNivel2(subcategoriaNivel1Id?: number): Observable<any> {
    let url = `${this.apiUrl}/subcategoria-nivel2`;
    if (subcategoriaNivel1Id) {
      url += `?subcategoriaNivel1Id=${subcategoriaNivel1Id}`;
    }
    return this.http.get(url);
  }

  getSubcategoriasNivel2Ativas(subcategoriaNivel1Id?: number): Observable<any> {
    let url = `${this.apiUrl}/subcategoria-nivel2/ativas`;
    if (subcategoriaNivel1Id) {
      url += `?subcategoriaNivel1Id=${subcategoriaNivel1Id}`;
    }
    return this.http.get(url);
  }

  createSubcategoriaNivel2(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/subcategoria-nivel2`, data);
  }

  updateSubcategoriaNivel2(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/subcategoria-nivel2/${id}`, data);
  }

  deleteSubcategoriaNivel2(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/subcategoria-nivel2/${id}`);
  }

  // Subcategorias Nível 3
  getSubcategoriasNivel3(subcategoriaNivel2Id?: number): Observable<any> {
    let url = `${this.apiUrl}/subcategoria-nivel3`;
    if (subcategoriaNivel2Id) {
      url += `?subcategoriaNivel2Id=${subcategoriaNivel2Id}`;
    }
    return this.http.get(url);
  }

  getSubcategoriasNivel3Ativas(subcategoriaNivel2Id?: number): Observable<any> {
    let url = `${this.apiUrl}/subcategoria-nivel3/ativas`;
    if (subcategoriaNivel2Id) {
      url += `?subcategoriaNivel2Id=${subcategoriaNivel2Id}`;
    }
    return this.http.get(url);
  }

  createSubcategoriaNivel3(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/subcategoria-nivel3`, data);
  }

  updateSubcategoriaNivel3(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/subcategoria-nivel3/${id}`, data);
  }

  deleteSubcategoriaNivel3(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/subcategoria-nivel3/${id}`);
  }

  // Produtos
  getProdutos(filtros?: any): Observable<any> {
    let url = `${this.apiUrl}/produto`;
    if (filtros) {
      const params = new URLSearchParams();
      if (filtros.categoriaId) params.append('categoriaId', filtros.categoriaId);
      if (filtros.subcategoriaNivel1Id) params.append('subcategoriaNivel1Id', filtros.subcategoriaNivel1Id);
      if (filtros.subcategoriaNivel2Id) params.append('subcategoriaNivel2Id', filtros.subcategoriaNivel2Id);
      if (filtros.subcategoriaNivel3Id) params.append('subcategoriaNivel3Id', filtros.subcategoriaNivel3Id);
      if (filtros.status !== undefined) params.append('status', filtros.status);
      if (params.toString()) url += '?' + params.toString();
    }
    return this.http.get(url);
  }

  getProduto(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/produto/${id}`);
  }

  createProduto(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/produto`, data);
  }

  updateProduto(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/produto/${id}`, data);
  }

  ativarProduto(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/produto/${id}/ativar`, {});
  }

  inativarProduto(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/produto/${id}/inativar`, {});
  }

  getLojasVinculadasProduto(produtoId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/produto/${produtoId}/lojas-vinculadas`);
  }

  deleteProduto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/produto/${id}`);
  }

  uploadImagem(produtoId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/produto/${produtoId}/imagens`, formData);
  }

  deleteImagem(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/produto/imagens/${id}`);
  }

  getProdutosSemEstoque(): Observable<any> {
    return this.http.get(`${this.apiUrl}/produto/sem-estoque`);
  }

  // Lojas
  getLojas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/loja`);
  }

  getLojasAtivas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/loja/ativas`);
  }

  getLoja(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/loja/${id}`);
  }

  createLoja(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/loja`, data);
  }

  updateLoja(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/loja/${id}`, data);
  }

  getProdutosVinculadosLoja(lojaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/loja/${lojaId}/produtos-vinculados`);
  }

  inativarLoja(id: number, transferirParaLojaId?: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/loja/${id}/inativar`, {
      transferirParaLojaId: transferirParaLojaId || undefined,
    });
  }

  deleteLoja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/loja/${id}`);
  }

  // Estoque
  getEstoques(filtros?: any): Observable<any> {
    let url = `${this.apiUrl}/estoque`;
    if (filtros) {
      const params = new URLSearchParams();
      if (filtros.produtoId) params.append('produtoId', filtros.produtoId);
      if (filtros.lojaId) params.append('lojaId', filtros.lojaId);
      if (params.toString()) url += '?' + params.toString();
    }
    return this.http.get(url);
  }

  createEstoque(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/estoque`, data);
  }

  updateEstoque(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/estoque/${id}`, data);
  }

  deleteEstoque(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/estoque/${id}`);
  }

  deleteAllEstoquesByProduto(produtoId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/estoque/produto/${produtoId}`);
  }

  updateOrCreateEstoqueByProduto(produtoId: number, data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/estoque/produto/${produtoId}/update-or-create`, data);
  }
}


