import { track, api,LightningElement } from 'lwc';
import downloadLabel from '@salesforce/label/c.Download';
import fileNameLabel from '@salesforce/label/c.FileName';
import titleLabel from '@salesforce/label/c.lCard_title';
import resetLabel from '@salesforce/label/c.btn_Reset';
import rateLabel from '@salesforce/label/c.li_Rate';
import tenureLabel from '@salesforce/label/c.li_Tenure';
import amountLabel from '@salesforce/label/c.li_Amount';
import PieChartPrncplAmtLabel from '@salesforce/label/c.p_pnc_Amt';
import PieChartIntrstAmtLabel from '@salesforce/label/c.p_Int_Amt';
import PieChartHeaderLabel from '@salesforce/label/c.p_Chart';

import l_Chart from '@salesforce/label/c.l_Chart';
import l_lbl_xAxes from '@salesforce/label/c.li_Tenure';
import l_lbl_yAxes from '@salesforce/label/c.l_lbl_yAxes';
import l_lbl_Int from '@salesforce/label/c.l_lbl_Int';
import l_lbl_pnc from '@salesforce/label/c.l_lbl_pnc';
import l_lbl_emi from '@salesforce/label/c.l_lbl_emi';
import tbl_Mnth from '@salesforce/label/c.tbl_Mnth';
import tbl_opn_bal from '@salesforce/label/c.tbl_opn_bal';
import tbl_Pnc from '@salesforce/label/c.tbl_Pnc';
import tbl_Int from '@salesforce/label/c.tbl_Int';
import tbl_emi from '@salesforce/label/c.tbl_emi';
import tbl_out_bal from '@salesforce/label/c.tbl_out_bal';

import min_Amt from '@salesforce/label/c.min_Amt';
import max_Amt from '@salesforce/label/c.max_Amt';
import lbl_min_Amt from '@salesforce/label/c.lbl_min_Amt';
import lbl_max_Amt from '@salesforce/label/c.lbl_max_Amt';
import lbl_min_ten from '@salesforce/label/c.lbl_min_ten';
import lbl_max_ten from '@salesforce/label/c.lbl_max_ten';
import lbl_min_Int from '@salesforce/label/c.lbl_min_Int';
import lbl_max_Int from '@salesforce/label/c.lbl_max_Int';
import err_loadChartJs from '@salesforce/label/c.err_loadChartJs';

import chart from '@salesforce/resourceUrl/chart';
import {loadScript } from 'lightning/platformResourceLoader';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'
import { loadStyle } from 'lightning/platformResourceLoader';
import customSR from '@salesforce/resourceUrl/bfsiacctheme';




const columns2 = [
    { label: tbl_Mnth, fieldName: 'month', type : 'number', cellAttributes: { alignment: 'left' } },
    { label: tbl_opn_bal, fieldName: 'openingbalance', type : 'number' , cellAttributes: { alignment: 'left' } },
    { label: tbl_Pnc, fieldName: 'principal',type : 'number', cellAttributes: { alignment: 'left' }  },
    { label: tbl_Int, fieldName: 'interest', type : 'number', cellAttributes: { alignment: 'left' } },
    { label: tbl_emi, fieldName: 'monthlyEMI',type : 'number', cellAttributes: { alignment: 'left' }  },
    { label: tbl_out_bal, fieldName: 'outstandingbalance', type : 'number' , cellAttributes: { alignment: 'left' } },
    
];
export default class emiCalculator extends LightningElement {
    
    @api amount;
    @api rate;
    @api tenure;

    @track result;
    @track totalAmount;
    @track totalInterest;
    @track xAxisVal= [];

    defaultAmount;
    defaultRate;
    defaultTenure;

    @track  data = [];

    @track hrefdata;  

    label = {
        downloadLabel,
        fileNameLabel,
        titleLabel,
        resetLabel,
        rateLabel,
        tenureLabel,
        amountLabel,
        min_Amt,
        max_Amt,
        lbl_min_Amt,
        lbl_max_Amt,
        lbl_min_ten,
        lbl_max_ten,
        lbl_min_Int,
        lbl_max_Int,
        l_lbl_xAxes,
        l_lbl_yAxes,
        l_Chart,
        l_lbl_Int,
        l_lbl_pnc,
        l_lbl_emi,

        err_loadChartJs
    };

    @api chartjsInitialized = false;
    error;
    values = [];
    values2 = [];
    values3 = [];
    colors=[];


    hideTableHeader = false;
    @track  data2 = [];
    @track  columns2 = columns2;

    @track  data3 = [];
       
    onInputChangeHandler(event) {
        const name = event.target.name;
        if (name === 'Amount1') {
            this.chartjsInitialized = false;
            this.amount = event.target.value;
            
            if (!isNaN(this.amount) && !isNaN(this.tenure)   ) {
                const numb1 = parseInt(this.amount, 10);
                const numb2 =  parseFloat(this.rate);
                const numb3 = parseInt(this.tenure, 10);
                
                this.amortizationDetails(numb1,numb2,numb3);
            }
           
        } else if (name === 'tenure1') {
            
            this.tenure = event.target.value;
              const numb1 = parseInt(this.amount, 10);
                    const numb2 =  parseFloat(this.rate);
                    const numb3 = parseInt(this.tenure, 10);
                  
                    this.amortizationDetails(numb1,numb2,numb3);
        }
        else if (name === 'rate1') {
            
            this.rate = event.target.value;
          
            const numb1 = parseInt(this.amount, 10);
                    const numb2 =  parseFloat(this.rate);
                    
                    const numb3 = parseInt(this.tenure, 10);
                    
                    this.amortizationDetails(numb1,numb2,numb3);
        }
        
    }


    onResetButtonCLick(event){
        this.amount = this.defaultAmount;
        this.rate = this.defaultRate;
        this.tenure =this.defaultTenure;
        this.amortizationDetails(this.defaultAmount,this.defaultRate,this.defaultTenure);
    }
    renderedCallback() {
        Promise.all([
            loadStyle(this, customSR)
        ])
    }
    connectedCallback(){

        const numb1 = parseInt(this.amount, 10);
        const numb2 = parseFloat(this.rate);
        const numb3 = parseInt(this.tenure, 10);
        this.defaultAmount = numb1;
        this.defaultRate = numb2;
        this.defaultTenure = numb3;  
        this.amortizationDetails(numb1,numb2,numb3);
 }


    downloadEmiDetail(event){
       
       let columnHeader = [tbl_Mnth,tbl_opn_bal,tbl_emi, tbl_Pnc,tbl_Int,tbl_out_bal]; 
        let jsonKeys = [ "month","openingbalance","monthlyEMI","principal","interest","outstandingbalance"];
        var jsonRecordsData = this.data3;  
        let csvIterativeData;  
        let csvSeperator  
        let newLineCharacter;  
        csvSeperator = ",";  
        newLineCharacter = "\n";  
        csvIterativeData = "";  
        csvIterativeData += columnHeader.join(csvSeperator);  
        csvIterativeData += newLineCharacter;  
        for (let i = 0; i < jsonRecordsData.length; i++) {  
          let counter = 0;  
          for (let iteratorObj in jsonKeys) {  
            let dataKey = jsonKeys[iteratorObj];  
            if (counter > 0) {  csvIterativeData += csvSeperator;  }  
            if (  jsonRecordsData[i][dataKey] !== null &&  
              jsonRecordsData[i][dataKey] !== undefined  
            ) {  csvIterativeData += '"' + jsonRecordsData[i][dataKey] + '"';  
            } else {  csvIterativeData += '""';  
            }  
            counter++;  
          }  
          csvIterativeData += newLineCharacter;  
        }  
        this.hrefdata = "data:text/csv;charset=utf-8," + encodeURI(csvIterativeData);  

        let downloadElement = document.createElement('a');
        downloadElement.href = this.hrefdata;
        downloadElement.target = '_self';
        downloadElement.download = this.label.fileNameLabel;
        document.body.appendChild(downloadElement);
        downloadElement.click(); 
      }

      Init() {
        Promise.all([
            loadScript(this, chart)
        ])
        .then(() => {
            this.Initializechartjs();
            this.InitializePiechartjs();
        })
        .catch(error => {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: err_loadChartJs,
                    message: error.message,
                    variant: 'error'
                })
            );
        });
    

      }

    amortizationDetails(principal, rate, tenure){

       
    
        let rate2 =  rate/ (100 * 12);
        let emi2 = (principal* rate2* Math.pow(1+rate2,tenure))/
                                (Math.pow(1+rate2,tenure)-1);
        
        let totalAmnt = emi2*tenure;
        let totalIntrst = totalAmnt - principal;
        
        this.totalInterest = Math.round(totalIntrst);
        

       this.xAxisVal =[];

        let c_mnth_table;
        let c_mnth_graph;
        let c_openingBalance_table;
        let c_openingBalance_graph;
        let c_outstangBalance_table;
        let c_outstangBalance_graph;
        let c_Emi_table;
        let c_Emi_graph;
        let c_interest_table;
        let c_interest_graph;
        let c_principal_table;
        let c_principal_graph;
        let c_mnth_table_rounded;
        let c_mnth_graph_rounded;
        let c_openingBalance_table_rounded;
        let c_openingBalance_graph_rounded;
        let c_outstangBalance_table_rounded;
        let c_outstangBalance_graph_rounded;
        let c_Emi_table_rounded;
        let c_Emi_graph_rounded;
        let c_interest_table_rounded;
        let c_interest_graph_rounded;
        let c_principal_table_rounded;
        let c_principal_graph_rounded;

        



        this.values =[];  // interest
        this.values2 = []; // principle
        this.values3 =[]; // EMI 
        this.data2 =[]; 
        this.data3 =[];

    for(let i = 1; i <= tenure; i++)
    {
        c_mnth_table = i;
        c_mnth_graph = i;
           if(i==1){    
            c_openingBalance_table = principal;
            c_openingBalance_graph = principal;
           }
           else {
            c_openingBalance_table = c_outstangBalance_table;
            c_openingBalance_graph = c_outstangBalance_graph;           
           }
            c_Emi_table = emi2;
            c_Emi_graph = emi2;
            c_interest_table = c_openingBalance_table * rate2;
            c_interest_graph = c_openingBalance_graph * rate2;
            c_principal_table = c_Emi_table - c_interest_table;
            c_principal_graph = c_Emi_graph - c_interest_graph;
            c_outstangBalance_table = c_openingBalance_table - c_principal_table;
            c_outstangBalance_graph = c_openingBalance_graph - c_principal_graph;
//rounding off values
c_mnth_table_rounded = Math.round(c_mnth_table);
c_mnth_graph_rounded = Math.round(c_mnth_graph);
c_openingBalance_table_rounded = Math.round(c_openingBalance_table);
c_openingBalance_graph_rounded = Math.round(c_openingBalance_graph);
c_outstangBalance_table_rounded = Math.round(c_outstangBalance_table);
c_outstangBalance_graph_rounded = Math.round(c_outstangBalance_graph);
c_Emi_table_rounded = Math.round(c_Emi_table);
c_Emi_graph_rounded = Math.round(c_Emi_graph);
c_interest_table_rounded = Math.round(c_interest_table);
c_interest_graph_rounded = Math.round(c_interest_graph);
c_principal_table_rounded = Math.round(c_principal_table);
c_principal_graph_rounded = Math.round(c_principal_graph);


        if(i<=6){
            this.data2.push(  { 
                openingbalance:  c_openingBalance_table_rounded,
                month:  c_mnth_table_rounded,
                principal:  c_principal_table_rounded,
                interest:  c_interest_table_rounded,
                monthlyEMI:  c_Emi_table_rounded,
                outstandingbalance: c_outstangBalance_table_rounded
                    }   );
        }

            this.data3.push(  { 
                openingbalance:  c_openingBalance_graph_rounded,
                month:  c_mnth_graph_rounded,
                principal:  c_principal_graph_rounded,
                interest:  c_interest_graph_rounded,
                monthlyEMI:  c_Emi_graph_rounded,
                outstandingbalance: c_outstangBalance_graph_rounded
                    }   );

        this.xAxisVal.push(c_mnth_graph_rounded); 
        this.values.push(c_interest_graph_rounded);  // interest
        this.values2.push(c_principal_graph_rounded); // principle
        this.values3.push(c_Emi_graph_rounded); // EMI 
         }

        this.Init();

    }

    Initializechartjs() {
        //Get the context of the canvas element we want to select
        
        var ctx = this.template.querySelector(".chart");
        var monthlabels = this.xAxisVal;
        if (window.lineChart != undefined)
        window.lineChart.destroy();
        window.lineChart  = new window.Chart(ctx, {

                type: 'line',
                data: {
                    labels: monthlabels,
                    datasets: [{
                        label: l_lbl_Int,
                        backgroundColor: this.colors,
                        data: this.values,
                        borderColor: 'rgba(121, 159, 222, 1)',
                        fill: false,
                        pointBackgroundColor: 'rgba(121, 159, 222, 1)',
                        pointBorderWidth: 2,
                        pointHoverRadius: 10,
                        pointRadius: 2,
                        bezierCurve: true,
                        pointHitRadius: 1,
                    
                    },
                    {
                    label:  l_lbl_pnc,
                    backgroundColor: this.colors,
                    data: this.values2,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    fill: false,
                    pointBackgroundColor: 'rgba(75, 192, 192, 1)',
                    pointBorderWidth: 2,
                    pointHoverRadius: 10,
                    pointRadius: 2,
                    bezierCurve: true,
                    pointHitRadius: 1,
               
                    },
                    {
                        label: l_lbl_emi,
                        backgroundColor: this.colors,
                        data: this.values3,
                    
                        borderColor:"#F56580",
                        fill: false,
                        pointBackgroundColor: "#F56580",
                        pointBorderWidth: 2,
                        pointHoverRadius: 10,
                        pointRadius: 2,
                        bezierCurve: true,
                        pointHitRadius: 1,
                    
                        }
                
                ]
                },

                options: {

                    title: {
                        display: true,
                        text: l_Chart
                    },
                    responsive: true,
                    legend: {
                        position: 'top',
                        padding: 10,
                    
                    },

                    scales : {
                        xAxes: [
                            {
                            title: {
                                        display: true,
                                    },
                                    scaleLabel: { display: true, labelString: l_lbl_xAxes }
                            }
                        ],
                        yAxes: [{   
                                title :{
                                    display: true,
                                },
                                scaleLabel: { display: true, labelString: l_lbl_yAxes },
                                beginAtZero: true,
                                ticks: {
                                    autoSkip: true,
                                }
                            }]
                    }
                }
            
            });
    }

    InitializePiechartjs() {
        //Get the context of the canvas element we want to select
    
        var ctxPie = this.template.querySelector(".pie-chart");
       
        if (window.pieChart != undefined)
        window.pieChart.destroy();

        window.pieChart  = new window.Chart(ctxPie, {

            type: 'pie',
                
            data: {
                labels: [
                    PieChartPrncplAmtLabel,
                    PieChartIntrstAmtLabel
          
                  ],
                datasets: [{
                    backgroundColor: ['rgba(75, 192, 192, 1)', 'rgba(121, 159, 222, 1)' ],
                    data:  [this.amount,this.totalInterest],

}
            ]
            },
                       
            options: {
           
                title: {
                    display: true,
                    text: PieChartHeaderLabel
                  },
                  responsive: true,
                legend: {
                    position: 'top',
                    padding: 10,
            
                },
            }
        });
    }

    
}